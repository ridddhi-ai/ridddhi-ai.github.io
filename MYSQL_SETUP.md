# MySQL Setup

## 1. Create the database

Run the SQL in [mysql-schema.sql](./mysql-schema.sql) inside MySQL Workbench or the MySQL command line.

## 2. Install backend dependencies

```powershell
npm install
```

## 3. Configure environment variables

Use the values from `.env.example`:

```powershell
$env:DB_HOST="localhost"
$env:DB_PORT="3306"
$env:DB_USER="root"
$env:DB_PASSWORD="9090"
$env:DB_NAME="futurefund_guide"
```

## 4. Start the app

```powershell
npm start
```

Open `http://localhost:3000/login.html`.
