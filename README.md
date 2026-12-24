# Vizitorz – Maharashtra Tourism Website

Vizitorz is a tourism website designed to explore Maharashtra's tourist destinations, discover attractions, and plan trips.

## 1. Clone the Project

Open your IDE (VS Code) and launch the terminal.

Run the following command:

```bash
git clone https://github.com/sarthakpandey639/Maharashtra-Tourism.git
```

This will download the project to your computer.

## 2. Run the Frontend

Open the cloned project folder in your IDE.

Open the terminal and navigate to the project directory:

```bash
cd folder_name
```

Install the required dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

Open your browser and visit:

```text
http://localhost:3000
```

## 3. Run the Backend Server

First, install XAMPP on your laptop.

Open the IDE terminal and navigate to your project directory.

Run the following command:

```bash
C:\xampp\php\php.exe -S localhost:8000 -t backend
```

The PHP backend server will start at:

```text
http://localhost:8000
```

**Note:** Keep the backend terminal running while using the website.

## 4. Set Up and Run the Database

1. Open XAMPP Control Panel.
2. Start the MySQL service.
3. Open phpMyAdmin in your browser:

   ```text
   http://localhost/phpmyadmin
   ```

4. Create the database required by the project (check the database configuration file for its name).
5. Select the database.
6. Open the SQL tab.
7. Copy the SQL schema provided in the project.
8. Paste the SQL code and click Go to execute it.

Your database tables will now be created.

## 5. Run the Complete Project

Make sure all three services are running:

- **Frontend:** Next.js development server (`localhost:3000`)
- **Backend:** PHP server (`localhost:8000`)
- **Database:** MySQL through XAMPP

Now open the frontend in your browser:

```text
http://localhost:3000
```

Your Vizitorz – Maharashtra Tourism Website is ready to use!
