# Smart Exam System - Backend

This folder contains the Node.js, Express, and MongoDB backend for the Smart Exam Management System.

## Prerequisites

- [Node.js](https://nodejs.org/) (v16 or later)
- [MongoDB](https://www.mongodb.com/try/download/community). You can use a local installation or a cloud service like MongoDB Atlas.

## Setup Instructions

1.  **Navigate to the backend directory:**
    From the root of the project, run:
    ```bash
    cd backend
    ```

2.  **Install dependencies:**
    ```bash
    npm install
    ```

3.  **Create a `.env` file:**
    Create a file named `.env` in this `backend` directory by copying the example file:
    ```bash
    cp .env.example .env
    ```

4.  **Configure environment variables:**
    Open the newly created `.env` file and add your MongoDB connection string. If you are using MongoDB Atlas, it will look something like this:
    ```
    PORT=5000
    MONGO_URI=mongodb+srv://<your_username>:<your_password>@your_cluster.mongodb.net/examdb?retryWrites=true&w=majority
    ```
    Replace `<your_username>`, `<your_password>`, and `your_cluster` with your actual MongoDB credentials.

5.  **Seed the database (Important!):**
    To be able to log in, you need users in your database. I have created a script to add the initial teacher and student accounts. Run this command **once** to populate your database:
    ```bash
    npm run seed
    ```
    This will delete any existing users and add the default accounts from the original application.

6.  **Start the server:**
    To run the server in development mode (which automatically restarts on file changes):
    ```bash
    npm run dev
    ```
    To run in production mode:
    ```bash
    npm start
    ```

The server should now be running on `http://localhost:5000`. The frontend application will now be able to communicate with it for logging in.
