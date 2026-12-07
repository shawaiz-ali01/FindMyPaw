from unittest.mock import Mock, patch
from django.urls import reverse
from rest_framework import status
from rest_framework.test import APITestCase

from .models import PetQR


class QRIdentificationTests(APITestCase):
    def _mock_pet_response(self, status_code=200, payload=None):
        resp = Mock()
        resp.status_code = status_code
        resp.json.return_value = payload or {}
        return resp

    @patch('qr_codes.services.requests.get')
    def test_qr_generation_uniqueness_and_no_duplicates(self, mock_get):
        mock_get.side_effect = [
            self._mock_pet_response(
                200,
                {
                    'id': 10,
                    'owner': 1,
                    'name': 'Buddy',
                    'breed': 'Golden Retriever',
                    'age': '3 years',
                    'gender': 'Male',
                    'weight': '28',
                    'image': '/images/golden-retriever.jpg',
                    'condition': 'None',
                    'allergy': 'Chicken',
                    'lost': False,
                },
            ),
            self._mock_pet_response(
                200,
                {
                    'id': 10,
                    'owner': 1,
                    'name': 'Buddy',
                    'breed': 'Golden Retriever',
                    'age': '3 years',
                    'gender': 'Male',
                    'weight': '28',
                    'image': '/images/golden-retriever.jpg',
                    'condition': 'None',
                    'allergy': 'Chicken',
                    'lost': False,
                },
            ),
            self._mock_pet_response(
                200,
                {
                    'id': 11,
                    'owner': 1,
                    'name': 'Luna',
                    'breed': 'Tabby Cat',
                    'age': '2 years',
                    'gender': 'Female',
                    'weight': '4',
                    'image': '',
                    'condition': '',
                    'allergy': '',
                    'lost': False,
                },
            ),
        ]

        self.client.credentials(HTTP_AUTHORIZATION='Token owner1-token')
        url_10 = reverse('pet-qr-detail', args=[10])
        res1 = self.client.post(url_10)
        self.assertEqual(res1.status_code, status.HTTP_200_OK)
        token_10 = res1.data['qr_token']
        self.assertNotEqual(token_10, '10')
        self.assertGreaterEqual(len(token_10), 16)

        # Repeated request must not create duplicate PetQR records
        res2 = self.client.post(url_10)
        self.assertEqual(res2.status_code, status.HTTP_200_OK)
        self.assertEqual(res2.data['qr_token'], token_10)
        self.assertEqual(PetQR.objects.filter(pet_id=10).count(), 1)

        # Second pet gets a distinct QR token
        res3 = self.client.post(reverse('pet-qr-detail', args=[11]))
        self.assertEqual(res3.status_code, status.HTTP_200_OK)
        self.assertNotEqual(res3.data['qr_token'], token_10)

    @patch('qr_codes.services.requests.get')
    def test_other_owner_or_unauthenticated_cannot_access_qr(self, mock_get):
        # Unauthenticated (no header)
        res_unauth = self.client.post(reverse('pet-qr-detail', args=[10]))
        self.assertEqual(res_unauth.status_code, status.HTTP_401_UNAUTHORIZED)

        # Another owner: Pet Management returns 404
        mock_get.return_value = self._mock_pet_response(404, {'detail': 'Not found.'})
        self.client.credentials(HTTP_AUTHORIZATION='Token other-owner-token')
        res_other = self.client.post(reverse('pet-qr-detail', args=[10]))
        self.assertEqual(res_other.status_code, status.HTTP_404_NOT_FOUND)

        res_img_other = self.client.get(reverse('pet-qr-image', args=[10]))
        self.assertEqual(res_img_other.status_code, status.HTTP_404_NOT_FOUND)

    @patch('qr_codes.services.requests.get')
    def test_qr_image_png_download_and_public_lookup(self, mock_get):
        mock_get.return_value = self._mock_pet_response(
            200,
            {
                'id': 25,
                'owner': 2,
                'name': 'Max',
                'breed': 'Beagle',
                'age': '4 years',
                'gender': 'Male',
                'weight': '12',
                'image': '',
                'condition': 'Mild asthma',
                'allergy': 'Beef',
                'lost': True,
            },
        )
        self.client.credentials(HTTP_AUTHORIZATION='Token owner2-token')
        img_res = self.client.get(reverse('pet-qr-image', args=[25]) + '?download=1')
        self.assertEqual(img_res.status_code, status.HTTP_200_OK)
        self.assertEqual(img_res['Content-Type'], 'image/png')
        self.assertTrue(img_res.content.startswith(b'\x89PNG'))
        self.assertIn('attachment', img_res['Content-Disposition'])

        qr_record = PetQR.objects.get(pet_id=25)

        # Public lookup without any credentials
        self.client.credentials()
        pub_res = self.client.get(reverse('public-qr-profile', args=[qr_record.qr_token]))
        self.assertEqual(pub_res.status_code, status.HTTP_200_OK)
        self.assertEqual(pub_res.data['name'], 'Max')
        self.assertEqual(pub_res.data['condition'], 'Mild asthma')
        self.assertTrue(pub_res.data['lost'])
        self.assertNotIn('owner_id', pub_res.data)
        self.assertNotIn('owner', pub_res.data)

        # Invalid token returns 404
        invalid_res = self.client.get(reverse('public-qr-profile', args=['nonexistent-token-xyz']))
        self.assertEqual(invalid_res.status_code, status.HTTP_404_NOT_FOUND)

    @patch('qr_codes.views.fetch_public_health_info')
    def test_public_qr_profile_with_healthcare_and_graceful_fallback(self, mock_health):
        qr_record = PetQR.objects.create(
            pet_id=88,
            owner_id=3,
            pet_name='Bella',
            breed='Poodle',
        )
        url = reverse('public-qr-profile', args=[qr_record.qr_token])

        # Healthcare Service available
        mock_health.return_value = {
            'medical_conditions': 'Epilepsy',
            'allergies': 'Dairy',
            'emergency_instructions': 'Call vet immediately if seizure occurs.',
        }
        res_ok = self.client.get(url)
        self.assertEqual(res_ok.status_code, status.HTTP_200_OK)
        self.assertTrue(res_ok.data['health_available'])
        self.assertEqual(res_ok.data['medical_conditions'], 'Epilepsy')
        self.assertEqual(res_ok.data['allergies'], 'Dairy')
        self.assertEqual(
            res_ok.data['emergency_instructions'],
            'Call vet immediately if seizure occurs.',
        )

        # Healthcare Service unavailable -> graceful fallback
        mock_health.return_value = None
        res_down = self.client.get(url)
        self.assertEqual(res_down.status_code, status.HTTP_200_OK)
        self.assertFalse(res_down.data['health_available'])
        self.assertEqual(res_down.data['name'], 'Bella')
        self.assertIsNone(res_down.data['emergency_instructions'])
