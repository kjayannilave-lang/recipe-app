Recipe Management System

A full-stack Recipe Management Application developed using React.js and Python Django. The application allows users to explore and manage recipes, while providing administrative features for managing users and recipes.

Technologies Used

Frontend

- React.js
- JavaScript
- HTML5
- CSS3

Backend

- Python
- Django
- Django REST Framework

Database

- MySQL

Tools

- Git and GitHub
- Visual Studio Code
- Postman

Features

- User registration and login
- Recipe listing and detailed recipe views
- User profile management
- Admin login and dashboard
- User management
- Recipe management
- Administrative reports

Project Structure

recipe-app/
├── backend/
│   ├── api/
│   ├── portal/
│   ├── recipe/
│   ├── manage.py
│   └── requirements.txt
├── public/
├── src/
├── package.json
└── README.md

Installation and Setup

1. Clone the repository

git clone https://github.com/kjayannilave-lang/recipe-app.git
cd recipe-app

2. Frontend Setup

npm install
npm start

Frontend runs at "http://localhost:3000".

3. Backend Setup

Open another terminal:

cd backend
pip install -r requirements.txt

Configure your environment variables and MySQL database settings.

Run migrations:

python manage.py migrate

Start the server:

python manage.py runserver

Backend runs at "http://127.0.0.1:8000/".

Developer

Nilav K Jayan

Full Stack Development | Python | Django | React.js
