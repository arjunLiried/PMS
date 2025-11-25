# oen-project-management

# How to use sample node js project

- clone new repository
- clone sample repository and copy all files to new repostory
- Open .env file and update all details
- Goto appsrc/_main_pages/home.html and update title
- Goto appsrc/_main_pages/login.html and update titles and images(if required)
- Sample programs can be found inside appsrc/settings
- Goto static/js/liri_skydash.js and update menu items
- Create folders, routes and controllers for each functions
- Map controller to server.js
- Change NODE_ENV=Production in .env for production live and NODE_ENV=Development for local testing

# Included in sample program
- Skydash all templates
- booostrap 5 libraries
- feather icons
- themify icos
- font awesome icons
- boostrap select 
- liri table
- liri form
- chart js
- liri calendar
- jquery ui
- sticky table


# Sample Table creation mysql query
CREATE TABLE permList(
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY, del BIT(1) DEFAULT FALSE,
    adon TIMESTAMP DEFAULT CURRENT_TIMESTAMP, upon TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    adby INT, upby INT,
    name VARCHAR(256), 
    action VARCHAR(256)
);
CREATE TABLE perm(
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY, del BIT(1) DEFAULT FALSE,
    adon TIMESTAMP DEFAULT CURRENT_TIMESTAMP, upon TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    adby INT, upby INT,
    name VARCHAR(256), 
    perm VARCHAR(512), 
    status VARCHAR(8) DEFAULT 'Active'
);
INSERT INTO perm (name, perm) VALUES ('Main Admin', '[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32, 33, 34, 35, 36, 37, 38, 39, 40, 41, 42, 43, 44, 45, 46, 47, 48, 49, 50, 51, 52, 53, 54, 55, 56, 57, 58, 59, 60]');
CREATE TABLE user(
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY, del BIT(1) DEFAULT FALSE,
    adon TIMESTAMP DEFAULT CURRENT_TIMESTAMP, upon TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    adby INT, upby INT,
    name VARCHAR(64), 
    address VARCHAR(256), 
    email VARCHAR(256), 
    pass VARCHAR(256), 
    phone VARCHAR(32),
    permid INT,
    jdate DATE,
    rdate DATE,
    status VARCHAR(32) DEFAULT 'Active'
);
INSERT INTO user (name, address, email, pass, phone, permid, jdate) VALUES ('Main Admin Name', 'Main Admin Address', 'admin@oen.com', 'admin@123', '8330097349', 1, '2025-01-01');
*/