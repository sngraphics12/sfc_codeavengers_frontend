
# EventSphere Database Schema

This document provides a detailed overview of the database schema for the EventSphere application. It outlines the structure of each table, including columns, data types, and relationships.

---

## Table of Contents
1.  [users](#1-users-table)
2.  [events](#2-events-table)
3.  [registrations](#3-registrations-table)
4.  [media](#4-media-table)
5.  [announcements](#5-announcements-table)
6.  [favorite_events](#6-favorite_events-table)
7.  [favorite_media](#7-favorite_media-table)

---

### 1. `users` Table
Stores information about all users, including participants, organizers, and admins.

| Column Name     | Data Type                               | Constraints/Notes                                       |
|-----------------|-----------------------------------------|---------------------------------------------------------|
| `id`            | `INT`                                   | `PRIMARY KEY`, `AUTO_INCREMENT`                         |
| `name`          | `VARCHAR(255)`                          | `NOT NULL` - Full name of the user.                     |
| `email`         | `VARCHAR(255)`                          | `NOT NULL`, `UNIQUE` - User's email and login username. |
| `password_hash` | `VARCHAR(255)`                          | `NOT NULL` - Hashed password for security.              |
| `role`          | `ENUM('participant', 'organizer', 'admin')` | `NOT NULL`, `DEFAULT 'participant'` - User's role.      |
| `enrollment_no` | `VARCHAR(50)`                           | `NULLABLE` - Unique ID for students.                    |
| `phone`         | `VARCHAR(20)`                           | `NULLABLE` - User's contact number.                     |
| `department`    | `VARCHAR(100)`                          | `NULLABLE` - Academic department for students.          |
| `created_at`    | `TIMESTAMP`                             | `DEFAULT CURRENT_TIMESTAMP`                             |

### 2. `events` Table
Contains all details related to events created by organizers.

| Column Name               | Data Type                                                    | Constraints/Notes                                                   |
|---------------------------|--------------------------------------------------------------|---------------------------------------------------------------------|
| `id`                      | `INT`                                                        | `PRIMARY KEY`, `AUTO_INCREMENT`                                     |
| `title`                   | `VARCHAR(255)`                                               | `NOT NULL` - The title of the event.                                |
| `description`             | `TEXT`                                                       | `NOT NULL` - A detailed description of the event.                   |
| `date`                    | `DATE`                                                       | `NOT NULL` - The date the event will take place.                    |
| `time`                    | `TIME`                                                       | `NOT NULL` - The start time of the event.                           |
| `venue`                   | `VARCHAR(255)`                                               | `NOT NULL` - The location of the event.                             |
| `category`                | `ENUM('Technical', 'Cultural', 'Sports', 'Workshop', 'Seminar')` | `NOT NULL` - The category of the event.                           |
| `organizer_id`            | `INT`                                                        | `FOREIGN KEY` references `users(id)`.                               |
| `banner_image`            | `LONGTEXT`                                                   | `NULLABLE` - Base64 encoded banner image for the event.             |
| `status`                  | `ENUM('Pending Approval', 'Approved', 'Rejected', 'Completed', 'Cancelled')` | `NOT NULL`, `DEFAULT 'Pending Approval'` - Current status of the event. |
| `max_seats`               | `INT`                                                        | `NOT NULL` - Maximum number of participants allowed.                |
| `booked_seats`            | `INT`                                                        | `NOT NULL`, `DEFAULT 0` - Current number of registered participants.  |
| `cancellation_cutoff_days`| `INT`                                                        | `NULLABLE`, `DEFAULT 2` - Days before event when cancellation is not allowed. |
| `created_at`              | `TIMESTAMP`                                                  | `DEFAULT CURRENT_TIMESTAMP`                                         |

### 3. `registrations` Table
Links users (participants) to events they have registered for.

| Column Name          | Data Type                           | Constraints/Notes                                                     |
|----------------------|-------------------------------------|-----------------------------------------------------------------------|
| `id`                 | `INT`                               | `PRIMARY KEY`, `AUTO_INCREMENT`                                       |
| `event_id`           | `INT`                               | `FOREIGN KEY` references `events(id)`.                                |
| `student_id`         | `INT`                               | `FOREIGN KEY` references `users(id)`.                                 |
| `registered_on`      | `TIMESTAMP`                         | `DEFAULT CURRENT_TIMESTAMP`                                           |
| `status`             | `ENUM('confirmed', 'cancelled', 'waitlist')` | `NOT NULL`, `DEFAULT 'confirmed'` - Registration status.            |
| `attended`           | `BOOLEAN`                           | `NOT NULL`, `DEFAULT FALSE` - `TRUE` if the participant attended.      |
| `feedback_rating`    | `INT`                               | `NULLABLE` - Star rating (1-5) given by the participant.              |
| `feedback_comment`   | `TEXT`                              | `NULLABLE` - Text feedback from the participant.                      |
| `certificate_fee_paid` | `BOOLEAN`                         | `NOT NULL`, `DEFAULT FALSE` - `TRUE` if the certificate fee is paid.   |
| **Unique Constraint**| `(event_id, student_id)`            | Prevents a user from registering for the same event multiple times.   |

### 4. `media` Table
Stores URLs and metadata for images and videos associated with events.

| Column Name   | Data Type            | Constraints/Notes                                        |
|---------------|----------------------|----------------------------------------------------------|
| `id`          | `INT`                | `PRIMARY KEY`, `AUTO_INCREMENT`                          |
| `event_id`    | `INT`                | `FOREIGN KEY` references `events(id)`.                   |
| `type`        | `ENUM('image', 'video')` | `NOT NULL` - Type of media.                            |
| `url`         | `LONGTEXT`           | `NOT NULL` - Base64 encoded media data.                  |
| `caption`     | `VARCHAR(255)`       | `NULLABLE` - A brief description of the media.           |
| `uploaded_by` | `INT`                | `FOREIGN KEY` references `users(id)` (organizer).        |
| `created_at`  | `TIMESTAMP`          | `DEFAULT CURRENT_TIMESTAMP`                              |

### 5. `announcements` Table
Stores system-wide announcements created by administrators.

| Column Name   | Data Type                               | Constraints/Notes                                          |
|---------------|-----------------------------------------|------------------------------------------------------------|
| `id`          | `INT`                                   | `PRIMARY KEY`, `AUTO_INCREMENT`                            |
| `title`       | `VARCHAR(255)`                          | `NOT NULL` - The title of the announcement.                |
| `message`     | `TEXT`                                  | `NOT NULL` - The content of the announcement.              |
| `target_role` | `ENUM('All', 'participant', 'organizer')` | `NOT NULL`, `DEFAULT 'All'` - The audience for the message.|
| `created_at`  | `TIMESTAMP`                             | `DEFAULT CURRENT_TIMESTAMP`                                |

### 6. `favorite_events` Table
A junction table to manage users' favorite events.

| Column Name | Data Type | Constraints/Notes                              |
|-------------|-----------|------------------------------------------------|
| `user_id`   | `INT`     | `PRIMARY KEY`, `FOREIGN KEY` references `users(id)`. |
| `event_id`  | `INT`     | `PRIMARY KEY`, `FOREIGN KEY` references `events(id)`. |

### 7. `favorite_media` Table
A junction table to manage users' favorite media items.

| Column Name | Data Type | Constraints/Notes                              |
|-------------|-----------|------------------------------------------------|
| `user_id`   | `INT`     | `PRIMARY KEY`, `FOREIGN KEY` references `users(id)`. |
| `media_id`  | `INT`     | `PRIMARY KEY`, `FOREIGN KEY` references `media(id)`. |