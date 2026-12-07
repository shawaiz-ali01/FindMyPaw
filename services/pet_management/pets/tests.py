from django.contrib.auth import get_user_model
from django.urls import reverse
from rest_framework import status
from rest_framework.test import APITestCase

from .models import Pet

User = get_user_model()


class PetAuthAndAPITests(APITestCase):
    def setUp(self):
        self.owner_a = User.objects.create_user(username='owner_a', password='StrongPass!123')
        self.owner_b = User.objects.create_user(username='owner_b', password='StrongPass!456')
        self.list_url = reverse('pet-list')

    def test_register_login_me_and_logout(self):
        reg_res = self.client.post(
            reverse('auth-register'),
            {
                'username': 'new_owner',
                'email': 'new@example.com',
                'first_name': 'Alex',
                'password': 'StrongNewPassword!99',
            },
            format='json',
        )
        self.assertEqual(reg_res.status_code, status.HTTP_201_CREATED)
        self.assertIn('token', reg_res.data)
        self.assertEqual(reg_res.data['user']['username'], 'new_owner')

        login_res = self.client.post(
            reverse('auth-login'),
            {'username': 'new_owner', 'password': 'StrongNewPassword!99'},
            format='json',
        )
        self.assertEqual(login_res.status_code, status.HTTP_200_OK)
        token = login_res.data['token']

        self.client.credentials(HTTP_AUTHORIZATION=f'Token {token}')
        me_res = self.client.get(reverse('auth-me'))
        self.assertEqual(me_res.status_code, status.HTTP_200_OK)
        self.assertEqual(me_res.data['username'], 'new_owner')

        logout_res = self.client.post(reverse('auth-logout'))
        self.assertEqual(logout_res.status_code, status.HTTP_204_NO_CONTENT)
        self.assertEqual(self.client.get(reverse('auth-me')).status_code, status.HTTP_401_UNAUTHORIZED)

    def test_unauthenticated_requests_are_rejected(self):
        response = self.client.get(self.list_url)
        self.assertEqual(response.status_code, status.HTTP_401_UNAUTHORIZED)

    def test_owner_crud_multiple_pets_and_image_data_url(self):
        self.client.force_authenticate(user=self.owner_a)
        sample_data_url = 'data:image/png;base64,' + ('A' * 600)

        res1 = self.client.post(
            self.list_url,
            {
                'name': 'Milo',
                'breed': 'Golden Retriever',
                'age': '3 years',
                'gender': 'Male',
                'weight': '28',
                'image': sample_data_url,
                'condition': 'None',
                'allergy': 'Chicken',
                'lost': False,
            },
            format='json',
        )
        self.assertEqual(res1.status_code, status.HTTP_201_CREATED)
        self.assertEqual(res1.data['image'], sample_data_url)
        pet_id = res1.data['id']

        res2 = self.client.post(
            self.list_url,
            {'name': 'Luna', 'breed': 'Tabby Cat'},
            format='json',
        )
        self.assertEqual(res2.status_code, status.HTTP_201_CREATED)

        list_res = self.client.get(self.list_url)
        self.assertEqual(list_res.status_code, status.HTTP_200_OK)
        self.assertEqual(len(list_res.data), 2)

        detail_url = reverse('pet-detail', args=[pet_id])
        patch_res = self.client.patch(detail_url, {'weight': '29', 'lost': True}, format='json')
        self.assertEqual(patch_res.status_code, status.HTTP_200_OK)
        self.assertEqual(patch_res.data['weight'], '29')
        self.assertTrue(patch_res.data['lost'])

        del_res = self.client.delete(detail_url)
        self.assertEqual(del_res.status_code, status.HTTP_204_NO_CONTENT)
        self.assertEqual(Pet.objects.filter(owner=self.owner_a).count(), 1)

    def test_owner_cannot_access_other_owners_pets(self):
        pet_a = Pet.objects.create(owner=self.owner_a, name='Buddy', breed='Beagle')
        self.client.force_authenticate(user=self.owner_b)

        list_res = self.client.get(self.list_url)
        self.assertEqual(list_res.status_code, status.HTTP_200_OK)
        self.assertEqual(len(list_res.data), 0)

        detail_url = reverse('pet-detail', args=[pet_a.id])
        self.assertEqual(self.client.get(detail_url).status_code, status.HTTP_404_NOT_FOUND)
        self.assertEqual(
            self.client.patch(detail_url, {'name': 'Hacked'}, format='json').status_code,
            status.HTTP_404_NOT_FOUND,
        )
        self.assertEqual(self.client.delete(detail_url).status_code, status.HTTP_404_NOT_FOUND)
