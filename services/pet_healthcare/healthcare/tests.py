from unittest.mock import Mock, patch
from django.test import override_settings
from django.urls import reverse
from rest_framework import status
from rest_framework.test import APITestCase

from .models import PetMedicalProfile, VaccinationRecord


class PetHealthcareTests(APITestCase):
    def _mock_pet(self, status_code=200, pet_id=1, owner_id=1):
        resp = Mock()
        resp.status_code = status_code
        resp.json.return_value = {'id': pet_id, 'owner': owner_id, 'name': f'Pet {pet_id}'}
        return resp

    @patch('healthcare.services.requests.get')
    def test_medical_profile_crud_and_multiple_pets(self, mock_get):
        mock_get.side_effect = [
            self._mock_pet(200, pet_id=1, owner_id=10),
            self._mock_pet(200, pet_id=1, owner_id=10),
            self._mock_pet(200, pet_id=1, owner_id=10),
            self._mock_pet(200, pet_id=2, owner_id=10),
            self._mock_pet(200, pet_id=1, owner_id=10),
        ]
        self.client.credentials(HTTP_AUTHORIZATION='Token owner10-token')

        # Create medical info for pet 1
        url1 = reverse('pet-medical-detail', args=[1])
        res = self.client.post(
            url1,
            {
                'medical_conditions': 'Mild asthma',
                'allergies': 'Chicken',
                'emergency_instructions': 'Keep calm and avoid running.',
            },
            format='json',
        )
        self.assertEqual(res.status_code, status.HTTP_201_CREATED)
        self.assertEqual(res.data['medical_conditions'], 'Mild asthma')

        # Retrieve medical info for pet 1
        get_res = self.client.get(url1)
        self.assertEqual(get_res.status_code, status.HTTP_200_OK)
        self.assertEqual(get_res.data['allergies'], 'Chicken')

        # Update medical info for pet 1
        patch_res = self.client.patch(
            url1,
            {'emergency_instructions': 'Use inhaler if wheezing.'},
            format='json',
        )
        self.assertEqual(patch_res.status_code, status.HTTP_200_OK)
        self.assertEqual(patch_res.data['emergency_instructions'], 'Use inhaler if wheezing.')

        # Create medical info for pet 2 under same owner
        url2 = reverse('pet-medical-detail', args=[2])
        res2 = self.client.post(
            url2,
            {'medical_conditions': 'None', 'allergies': 'Bee stings', 'emergency_instructions': ''},
            format='json',
        )
        self.assertEqual(res2.status_code, status.HTTP_201_CREATED)
        self.assertEqual(PetMedicalProfile.objects.filter(owner_id=10).count(), 2)

        # Delete medical info for pet 1
        del_res = self.client.delete(url1)
        self.assertEqual(del_res.status_code, status.HTTP_204_NO_CONTENT)
        self.assertFalse(PetMedicalProfile.objects.filter(pet_id=1).exists())

    @patch('healthcare.services.requests.get')
    def test_vaccination_crud_and_date_validation(self, mock_get):
        mock_get.return_value = self._mock_pet(200, pet_id=5, owner_id=10)
        self.client.credentials(HTTP_AUTHORIZATION='Token owner10-token')

        list_url = reverse('pet-vaccination-list', args=[5])

        # Invalid dates rejected
        bad_res = self.client.post(
            list_url,
            {
                'vaccine_name': 'Rabies',
                'date_administered': '2026-06-10',
                'next_due_date': '2026-05-01',
            },
            format='json',
        )
        self.assertEqual(bad_res.status_code, status.HTTP_400_BAD_REQUEST)

        # Create valid vaccination
        create_res = self.client.post(
            list_url,
            {
                'vaccine_name': 'Rabies',
                'date_administered': '2026-01-15',
                'next_due_date': '2027-01-15',
                'veterinarian': 'Dr. Emily Wilson',
                'notes': 'Annual booster',
            },
            format='json',
        )
        self.assertEqual(create_res.status_code, status.HTTP_201_CREATED)
        rec_id = create_res.data['id']

        # List vaccinations
        list_res = self.client.get(list_url)
        self.assertEqual(list_res.status_code, status.HTTP_200_OK)
        self.assertEqual(len(list_res.data), 1)

        # Update vaccination
        detail_url = reverse('vaccination-record-detail', args=[rec_id])
        patch_res = self.client.patch(detail_url, {'notes': 'Updated clinic note'}, format='json')
        self.assertEqual(patch_res.status_code, status.HTTP_200_OK)
        self.assertEqual(patch_res.data['notes'], 'Updated clinic note')

        # Delete vaccination
        del_res = self.client.delete(detail_url)
        self.assertEqual(del_res.status_code, status.HTTP_204_NO_CONTENT)
        self.assertEqual(VaccinationRecord.objects.filter(pet_id=5).count(), 0)

    @patch('healthcare.services.requests.get')
    def test_unauthenticated_and_cross_owner_rejection(self, mock_get):
        # Unauthenticated
        self.assertEqual(
            self.client.get(reverse('pet-medical-detail', args=[1])).status_code,
            status.HTTP_401_UNAUTHORIZED,
        )

        # Cross-owner
        mock_get.return_value = self._mock_pet(404)
        self.client.credentials(HTTP_AUTHORIZATION='Token other-owner')
        self.assertEqual(
            self.client.get(reverse('pet-medical-detail', args=[1])).status_code,
            status.HTTP_404_NOT_FOUND,
        )
        self.assertEqual(
            self.client.get(reverse('pet-vaccination-list', args=[1])).status_code,
            status.HTTP_404_NOT_FOUND,
        )

    @override_settings(INTERNAL_SERVICE_SECRET='test-shared-secret')
    def test_internal_public_health_endpoint_authorization_and_response(self):
        PetMedicalProfile.objects.create(
            pet_id=77,
            owner_id=9,
            medical_conditions='Diabetes',
            allergies='Soy',
            emergency_instructions='Needs insulin every 12 hours.',
        )
        url = reverse('internal-public-health', args=[77])

        # Missing or wrong secret -> 403
        self.assertEqual(self.client.get(url).status_code, status.HTTP_403_FORBIDDEN)
        self.assertEqual(
            self.client.get(url, HTTP_X_INTERNAL_SECRET='wrong').status_code,
            status.HTTP_403_FORBIDDEN,
        )

        # Valid secret -> 200 with safe fields only
        ok_res = self.client.get(url, HTTP_X_INTERNAL_SECRET='test-shared-secret')
        self.assertEqual(ok_res.status_code, status.HTTP_200_OK)
        self.assertEqual(ok_res.data['medical_conditions'], 'Diabetes')
        self.assertEqual(ok_res.data['allergies'], 'Soy')
        self.assertEqual(ok_res.data['emergency_instructions'], 'Needs insulin every 12 hours.')
        self.assertNotIn('owner_id', ok_res.data)

    @patch('healthcare.services.requests.get')
    def test_multiple_vaccinations_and_separate_pet_histories(self, mock_get):
        def _side_effect(url, **kwargs):
            if '/pets/1/' in url:
                return self._mock_pet(200, pet_id=1, owner_id=10)
            return self._mock_pet(200, pet_id=2, owner_id=10)

        mock_get.side_effect = _side_effect
        self.client.credentials(HTTP_AUTHORIZATION='Token owner10-token')

        # Create 2 vaccinations for pet 1 and 1 for pet 2
        self.client.post(
            reverse('pet-vaccination-list', args=[1]),
            {
                'vaccine_name': 'Rabies',
                'date_administered': '2026-01-10',
                'next_due_date': '2027-01-10',
            },
            format='json',
        )
        self.client.post(
            reverse('pet-vaccination-list', args=[1]),
            {
                'vaccine_name': 'DHPP',
                'date_administered': '2026-02-15',
                'next_due_date': '2027-02-15',
            },
            format='json',
        )
        self.client.post(
            reverse('pet-vaccination-list', args=[2]),
            {
                'vaccine_name': 'FVRCP',
                'date_administered': '2026-03-01',
                'next_due_date': '2027-03-01',
            },
            format='json',
        )

        res_pet1 = self.client.get(reverse('pet-vaccination-list', args=[1]))
        res_pet2 = self.client.get(reverse('pet-vaccination-list', args=[2]))
        self.assertEqual(len(res_pet1.data), 2)
        self.assertEqual(len(res_pet2.data), 1)
        self.assertEqual(res_pet2.data[0]['vaccine_name'], 'FVRCP')

    @override_settings(DEBUG=True)
    def test_cors_preflight_allows_lan_origin_for_vaccinations(self):
        res = self.client.options(
            reverse('pet-vaccination-list', args=[3]),
            HTTP_ORIGIN='http://192.168.1.2:5173',
            HTTP_ACCESS_CONTROL_REQUEST_METHOD='POST',
            HTTP_ACCESS_CONTROL_REQUEST_HEADERS='authorization,content-type',
        )
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        self.assertEqual(res.headers.get('Access-Control-Allow-Origin'), 'http://192.168.1.2:5173')
        self.assertIn('POST', res.headers.get('Access-Control-Allow-Methods', ''))
