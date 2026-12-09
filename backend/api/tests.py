from io import BytesIO

from django.contrib.auth.models import User
from django.core.files.uploadedfile import SimpleUploadedFile
from PIL import Image
from rest_framework.test import APITestCase

from portal.models import UserProfile


class ProfilePictureTests(APITestCase):

	def setUp(self):
		self.user = User.objects.create_user(
			username="profile-test@example.com",
			email="profile-test@example.com",
			password="test-password"
		)
		self.client.force_authenticate(user=self.user)

	def test_profile_picture_can_be_uploaded_and_retrieved(self):
		image_buffer = BytesIO()
		Image.new("RGB", (2, 2), color="red").save(image_buffer, format="PNG")
		image = SimpleUploadedFile(
			"avatar.png",
			image_buffer.getvalue(),
			content_type="image/png"
		)

		upload_response = self.client.put(
			"/api/profile/",
			{
				"first_name": "Profile",
				"profile_picture": image
			},
			format="multipart"
		)

		self.assertEqual(upload_response.status_code, 200)
		self.assertTrue(
			upload_response.data["profile_picture"].endswith("/media/profiles/avatar.png")
		)
		self.assertTrue(
			UserProfile.objects.filter(user=self.user).exists()
		)

		read_response = self.client.get("/api/profile/")

		self.assertEqual(read_response.status_code, 200)
		self.assertEqual(
			read_response.data["profile_picture"],
			upload_response.data["profile_picture"]
		)
