# Meridian Mobile — PHP / MySQL / JavaScript / HTML / CSS Source Package

## Requirements
- PHP 8.1+ with `pdo_mysql` extension
- MySQL 8.0+ or MariaDB 10.6+

## Setup
1. Import the database schema and initial phone varieties:
   ```bash
   mysql -u root -p < schema.sql
   ```
2. Configure environment variables (or edit `config/database.php`):
   ```bash
   export DB_HOST=127.0.0.1
   export DB_NAME=meridian_mobile
   export DB_USER=root
   export DB_PASS=your_password
   ```
3. Start the PHP built-in server:
   ```bash
   php -S localhost:8000
   ```
4. Open `http://localhost:8000/index.php` for the storefront and `http://localhost:8000/admin.php` for the Seller Desk.
