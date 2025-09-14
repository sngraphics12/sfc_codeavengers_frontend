# EventSphere Database Setup Guide

This guide provides the necessary instructions and SQL queries to set up the `eventsphere` database for the application.

---

## Prerequisites

Before you begin, ensure you have the following installed and running:
- MySQL Server (Version 8.0 or higher recommended)
- A MySQL client, such as the MySQL command-line client, MySQL Workbench, or DBeaver.

---

## Setup Instructions

Follow these steps to create the database, tables, and populate them with initial data.

### Step 1: Connect to MySQL

First, connect to your MySQL server using your preferred client. For the command-line client, use the following command and enter your password when prompted:

```bash
mysql -u root -p
```

### Step 2: Run the SQL Script

Copy the entire SQL script from the section below. Paste it into your MySQL client and execute it.

This script will perform the following actions:
1.  **Drop** the `eventsphere` database if it already exists to ensure a clean setup.
2.  **Create** a new `eventsphere` database.
3.  **Switch** to the `eventsphere` database.
4.  **Create all required tables**: `users`, `events`, `registrations`, `media`, `announcements`, `favorite_events`, and `favorite_media`.
5.  **Insert sample data**: This includes creating default users for each role (admin, organizer, participant) and sample events, registrations, and media to make the application usable immediately.

---

## Complete SQL Setup Script

```sql
-- Drop the database if it exists to start fresh
DROP DATABASE IF EXISTS eventsphere;

-- Create the new database
CREATE DATABASE eventsphere;

-- Switch to the new database
USE eventsphere;

--
-- Table structure for table `users`
--
CREATE TABLE `users` (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(255) NOT NULL,
  `email` varchar(255) NOT NULL,
  `password_hash` varchar(255) NOT NULL,
  `role` enum('participant','organizer','admin') NOT NULL DEFAULT 'participant',
  `enrollment_no` varchar(50) DEFAULT NULL,
  `phone` varchar(20) DEFAULT NULL,
  `department` varchar(100) DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `email` (`email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Table structure for table `events`
--
CREATE TABLE `events` (
  `id` int NOT NULL AUTO_INCREMENT,
  `title` varchar(255) NOT NULL,
  `description` text NOT NULL,
  `date` date NOT NULL,
  `time` time NOT NULL,
  `venue` varchar(255) NOT NULL,
  `category` enum('Technical','Cultural','Sports','Workshop','Seminar') NOT NULL,
  `organizer_id` int NOT NULL,
  `banner_image` LONGTEXT DEFAULT NULL,
  `status` enum('Pending Approval','Approved','Rejected','Completed','Cancelled') NOT NULL DEFAULT 'Pending Approval',
  `max_seats` int NOT NULL,
  `booked_seats` int NOT NULL DEFAULT '0',
  `cancellation_cutoff_days` int DEFAULT '2',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `organizer_id` (`organizer_id`),
  CONSTRAINT `events_ibfk_1` FOREIGN KEY (`organizer_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Table structure for table `registrations`
--
CREATE TABLE `registrations` (
  `id` int NOT NULL AUTO_INCREMENT,
  `event_id` int NOT NULL,
  `student_id` int NOT NULL,
  `registered_on` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `status` enum('confirmed','cancelled','waitlist') NOT NULL DEFAULT 'confirmed',
  `attended` tinyint(1) NOT NULL DEFAULT '0',
  `feedback_rating` int DEFAULT NULL,
  `feedback_comment` text,
  `certificate_fee_paid` tinyint(1) NOT NULL DEFAULT '0',
  PRIMARY KEY (`id`),
  UNIQUE KEY `event_id` (`event_id`,`student_id`),
  KEY `student_id` (`student_id`),
  CONSTRAINT `registrations_ibfk_1` FOREIGN KEY (`event_id`) REFERENCES `events` (`id`) ON DELETE CASCADE,
  CONSTRAINT `registrations_ibfk_2` FOREIGN KEY (`student_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Table structure for table `media`
--
CREATE TABLE `media` (
  `id` int NOT NULL AUTO_INCREMENT,
  `event_id` int NOT NULL,
  `type` enum('image','video') NOT NULL,
  `url` LONGTEXT NOT NULL,
  `caption` varchar(255) DEFAULT NULL,
  `uploaded_by` int NOT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `event_id` (`event_id`),
  KEY `uploaded_by` (`uploaded_by`),
  CONSTRAINT `media_ibfk_1` FOREIGN KEY (`event_id`) REFERENCES `events` (`id`) ON DELETE CASCADE,
  CONSTRAINT `media_ibfk_2` FOREIGN KEY (`uploaded_by`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Table structure for table `announcements`
--
CREATE TABLE `announcements` (
  `id` int NOT NULL AUTO_INCREMENT,
  `title` varchar(255) NOT NULL,
  `message` text NOT NULL,
  `target_role` enum('All','participant','organizer') NOT NULL DEFAULT 'All',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Table structure for table `favorite_events`
--
CREATE TABLE `favorite_events` (
  `user_id` int NOT NULL,
  `event_id` int NOT NULL,
  PRIMARY KEY (`user_id`,`event_id`),
  KEY `event_id` (`event_id`),
  CONSTRAINT `favorite_events_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  CONSTRAINT `favorite_events_ibfk_2` FOREIGN KEY (`event_id`) REFERENCES `events` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Table structure for table `favorite_media`
--
CREATE TABLE `favorite_media` (
  `user_id` int NOT NULL,
  `media_id` int NOT NULL,
  PRIMARY KEY (`user_id`,`media_id`),
  KEY `media_id` (`media_id`),
  CONSTRAINT `favorite_media_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  CONSTRAINT `favorite_media_ibfk_2` FOREIGN KEY (`media_id`) REFERENCES `media` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;


--
-- Seeding data for the tables
--

-- Default passwords for all users are 'password123'
-- The hash is: $2a$10$CwTycUXWue0Thq9StjUM0uXCxCFzFzFjssqtJb2b.jmSoX09lGT2K

INSERT INTO `users` (`id`, `name`, `email`, `password_hash`, `role`, `enrollment_no`, `phone`, `department`) VALUES
(1, 'Admin User', 'admin@eventsphere.com', '$2a$10$CwTycUXWue0Thq9StjUM0uXCxCFzFzFjssqtJb2b.jmSoX09lGT2K', 'admin', NULL, '1112223330', 'Administration'),
(2, 'Organizer User', 'organizer@eventsphere.com', '$2a$10$CwTycUXWue0Thq9StjUM0uXCxCFzFzFjssqtJb2b.jmSoX09lGT2K', 'organizer', NULL, '4445556660', 'Event Committee'),
(3, 'Participant User', 'participant@eventsphere.com', '$2a$10$CwTycUXWue0Thq9StjUM0uXCxCFzFzFjssqtJb2b.jmSoX09lGT2K', 'participant', 'E2024001', '7778889990', 'Computer Science');

INSERT INTO `events` (`id`, `title`, `description`, `date`, `time`, `venue`, `category`, `organizer_id`, `banner_image`, `status`, `max_seats`, `booked_seats`) VALUES
(1, 'CodeFest 2024', 'A 24-hour hackathon for all coding enthusiasts. Build something amazing and win exciting prizes!', '2024-10-26', '09:00:00', 'Main Auditorium', 'Technical', 2, 'https://images.unsplash.com/photo-1587620962725-abab7fe55159?auto=format&fit=crop&q=80&w=1470', 'Approved', 100, 1),
(2, 'Annual Sports Day', 'Compete in various track and field events. Show your sportsmanship and team spirit.', '2024-11-15', '08:00:00', 'College Sports Ground', 'Sports', 2, 'https://images.unsplash.com/photo-1579952363873-27f3bade9f55?auto=format&fit=crop&q=80&w=1470', 'Approved', 500, 0),
(3, 'Symphony Night', 'An evening of mesmerizing musical and cultural performances by our talented students.', '2023-09-05', '18:00:00', 'Open Air Theatre', 'Cultural', 2, 'https://images.unsplash.com/photo-1501281668745-f7f57925c3b4?auto=format&fit=crop&q=80&w=1470', 'Completed', 200, 1),
(4, 'AI/ML Workshop', 'A hands-on workshop on the fundamentals of Artificial Intelligence and Machine Learning.', '2024-12-01', '10:00:00', 'Seminar Hall 1', 'Workshop', 2, 'https://images.unsplash.com/photo-1674027444485-cec3da58eef4?auto=format&fit=crop&q=80&w=1557', 'Pending Approval', 50, 0);

INSERT INTO `registrations` (`event_id`, `student_id`, `status`, `attended`) VALUES
(1, 3, 'confirmed', 0),
(3, 3, 'confirmed', 1);

INSERT INTO `media` (`event_id`, `type`, `url`, `caption`, `uploaded_by`) VALUES
(3, 'image', 'https://picsum.photos/seed/event1/800/600', 'A spectacular performance!', 2),
(3, 'image', 'https://picsum.photos/seed/event2/800/600', 'Winners of the dance competition.', 2);

INSERT INTO `announcements` (`title`, `message`, `target_role`) VALUES
('Welcome to EventSphere!', 'The new portal is now live. Explore events and get involved!', 'All');

INSERT INTO `favorite_events` (`user_id`, `event_id`) VALUES
(3, 2);

INSERT INTO `favorite_media` (`user_id`, `media_id`) VALUES
(3, 1);

```

### Step 3: Configure Environment Variables

After the database is set up, you need to configure your backend application to connect to it. Create a `.env` file in your `server` directory and add the following variables, replacing the placeholder values with your actual database credentials.

```env
# Server Configuration
PORT=3001

# Database Configuration
DB_HOST=localhost
DB_PORT=3306
DB_USER=your_mysql_username
DB_PASSWORD=your_mysql_password
DB_NAME=eventsphere

# JWT Secret for Authentication
JWT_SECRET=your_super_secret_jwt_key
```

Your database is now ready. You can start the backend server, and it should connect successfully.