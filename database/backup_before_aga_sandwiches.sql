-- MariaDB dump 10.19  Distrib 10.4.32-MariaDB, for Win64 (AMD64)
--
-- Host: 127.0.0.1    Database: wmsu_canteen
-- ------------------------------------------------------
-- Server version	10.4.32-MariaDB

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

--
-- Table structure for table `activity_logs`
--

DROP TABLE IF EXISTS `activity_logs`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `activity_logs` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `user_id` int(11) DEFAULT NULL,
  `action` varchar(60) NOT NULL,
  `detail` varchar(255) NOT NULL DEFAULT '',
  `ip` varchar(45) NOT NULL DEFAULT '',
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=105 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `activity_logs`
--

LOCK TABLES `activity_logs` WRITE;
/*!40000 ALTER TABLE `activity_logs` DISABLE KEYS */;
INSERT INTO `activity_logs` VALUES (1,1,'login','','::1','2026-11-16 16:26:45'),(2,1,'logout','','::1','2026-11-16 16:26:45'),(3,1,'login','','::1','2026-11-16 16:27:01'),(4,1,'logout','','::1','2026-11-16 16:27:01'),(5,1,'login','','::1','2026-11-16 16:29:25'),(6,1,'logout','','::1','2026-11-16 16:29:25'),(7,1,'login','','::1','2026-11-16 16:29:25'),(8,1,'logout','','::1','2026-11-16 16:29:25'),(9,1,'login','','::1','2026-11-16 16:29:26'),(10,1,'logout','','::1','2026-11-16 16:29:26'),(11,1,'login','','::1','2026-11-16 16:29:26'),(12,1,'logout','','::1','2026-11-16 16:29:26'),(13,1,'login','','::1','2026-11-16 16:29:52'),(14,1,'login','','::1','2026-11-16 17:04:50'),(15,1,'vendor.status','id=1 active','::1','2026-11-16 17:05:15'),(16,2,'login','','::1','2026-11-16 17:05:39'),(17,7,'login','','::1','2026-11-16 17:14:57'),(18,7,'login','','::1','2026-11-16 17:16:51'),(19,3,'login','','::1','2026-11-16 17:17:15'),(20,2,'login','','::1','2026-11-17 16:12:27'),(21,2,'login','','::1','2026-11-17 16:22:44'),(22,1,'login','','::1','2026-11-17 16:23:57'),(23,2,'food.create','hatdog','::1','2026-11-17 16:26:00'),(24,2,'login','','::1','2026-11-17 16:44:38'),(25,2,'order.status','WM261118-00008 Pending Payment -> Confirmed','::1','2026-11-17 16:45:29'),(26,2,'order.status','WM261118-00008 Confirmed -> Preparing','::1','2026-11-17 16:45:29'),(27,2,'order.status','WM261118-00008 Preparing -> Ready for Pickup','::1','2026-11-17 16:45:35'),(28,2,'payment.verify','WM261118-00008 -> Paid','::1','2026-11-17 16:49:17'),(29,2,'order.status','WM261118-00008 Ready for Pickup -> Completed','::1','2026-11-17 16:49:27'),(30,2,'login','','::1','2026-11-17 17:54:55'),(31,7,'login','','::1','2026-11-17 18:05:53'),(32,7,'order.status','WM261118-00009 Pending Payment -> Confirmed','::1','2026-11-17 18:06:03'),(33,7,'order.status','WM261118-00009 Confirmed -> Preparing','::1','2026-11-17 18:06:03'),(34,7,'order.status','WM261118-00007 Pending Payment -> Confirmed','::1','2026-11-17 18:06:06'),(35,7,'order.status','WM261118-00007 Confirmed -> Preparing','::1','2026-11-17 18:06:06'),(36,7,'order.status','WM261117-00006 Pending Payment -> Confirmed','::1','2026-11-17 18:06:11'),(37,7,'order.status','WM261117-00006 Confirmed -> Preparing','::1','2026-11-17 18:06:11'),(38,7,'order.status','WM261117-00005 Pending Payment -> Confirmed','::1','2026-11-17 18:06:14'),(39,7,'order.status','WM261117-00005 Confirmed -> Preparing','::1','2026-11-17 18:06:14'),(40,7,'order.status','WM261116-00001 Pending Payment -> Confirmed','::1','2026-11-17 18:06:17'),(41,7,'order.status','WM261116-00001 Confirmed -> Preparing','::1','2026-11-17 18:06:17'),(42,7,'order.status','WM261118-00011 Pending Payment -> Confirmed','::1','2026-11-17 18:11:45'),(43,7,'order.status','WM261118-00011 Confirmed -> Preparing','::1','2026-11-17 18:11:45'),(44,7,'login','','::1','2026-11-17 18:30:06'),(45,8,'login','','::1','2026-11-17 18:30:27'),(46,2,'login','','::1','2026-11-17 18:34:35'),(47,1,'login','','::1','2026-11-17 18:37:42'),(48,1,'vendor.status','id=6 active','::1','2026-11-17 18:38:01'),(49,11,'login','','::1','2026-11-17 18:38:31'),(50,11,'food.create','kangkong chips','::1','2026-11-17 18:39:24'),(51,11,'order.status','WM261118-00020 Pending Payment -> Confirmed','::1','2026-11-17 18:40:17'),(52,11,'order.status','WM261118-00020 Confirmed -> Preparing','::1','2026-11-17 18:40:17'),(53,11,'order.status','WM261118-00020 Preparing -> Ready for Pickup','::1','2026-11-17 18:40:19'),(54,11,'payment.confirm_cash','WM261118-00020 -> Paid','::1','2026-11-17 18:40:28'),(55,11,'order.status','WM261118-00020 Ready for Pickup -> Completed','::1','2026-11-17 18:40:34'),(56,7,'login','','::1','2026-11-17 18:41:29'),(57,1,'login','','::1','2026-11-19 14:34:32'),(58,2,'login','','::1','2026-11-19 16:19:36'),(59,2,'order.status','WM261120-00027 Pending Payment -> Confirmed','::1','2026-11-19 16:21:41'),(60,2,'order.status','WM261120-00027 Confirmed -> Preparing','::1','2026-11-19 16:21:41'),(61,2,'payment.verify','WM261120-00027 -> Paid','::1','2026-11-19 16:21:56'),(62,2,'order.status','WM261120-00027 Preparing -> Ready for Pickup','::1','2026-11-19 16:22:06'),(63,2,'order.status','WM261120-00027 Ready for Pickup -> Completed','::1','2026-11-19 16:22:12'),(64,1,'login','','::1','2026-11-19 16:26:19'),(65,1,'login','','::1','2026-11-19 16:47:33'),(66,1,'vendor.create','id=7 stall=Practice Vendor email=practice@wmsu.edu.ph','::1','2026-11-19 16:54:12'),(67,12,'login','','::1','2026-11-19 16:55:13'),(68,12,'food.create','kangkong chips','::1','2026-11-19 16:59:51'),(69,1,'user.activate','id=10','::1','2026-11-19 17:24:49'),(70,1,'user.ban','id=8 reason=Policy Violation','::1','2026-11-19 17:33:19'),(71,1,'user.activate','id=8','::1','2026-11-19 17:33:25'),(72,12,'login','','::1','2026-11-19 17:35:46'),(73,12,'vendor.banner','id=7','::1','2026-11-19 17:36:39'),(74,12,'vendor.qr','id=7','::1','2026-11-19 17:48:42'),(75,12,'order.status','WM261120-00029 Pending Payment -> Cancelled','::1','2026-11-19 17:51:17'),(76,12,'order.status','WM261120-00028 Pending Payment -> Cancelled','::1','2026-11-19 17:51:20'),(77,12,'order.status','WM261120-00032 Pending Payment -> Confirmed','::1','2026-11-19 17:51:35'),(78,12,'order.status','WM261120-00032 Confirmed -> Preparing','::1','2026-11-19 17:51:35'),(79,12,'order.status','WM261120-00032 Preparing -> Ready for Pickup','::1','2026-11-19 17:51:43'),(80,12,'payment.verify','WM261120-00032 -> Paid','::1','2026-11-19 17:51:49'),(81,12,'order.status','WM261120-00032 Ready for Pickup -> Completed','::1','2026-11-19 17:51:51'),(82,12,'payment.verify','WM261120-00033 -> Paid','::1','2026-11-19 17:59:28'),(83,12,'order.status','WM261120-00033 Confirmed -> Preparing','::1','2026-11-19 17:59:41'),(84,12,'order.status','WM261120-00033 Preparing -> Ready for Pickup','::1','2026-11-19 17:59:44'),(85,12,'order.status','WM261120-00033 Ready for Pickup -> Completed','::1','2026-11-19 17:59:45'),(86,12,'order.status','WM261120-00034 Pending Payment -> Confirmed','::1','2026-11-19 18:00:28'),(87,12,'order.status','WM261120-00034 Confirmed -> Preparing','::1','2026-11-19 18:00:28'),(88,12,'order.status','WM261120-00034 Preparing -> Ready for Pickup','::1','2026-11-19 18:00:37'),(89,12,'payment.confirm_cash','WM261120-00034 -> Paid','::1','2026-11-19 18:00:41'),(90,12,'order.status','WM261120-00034 Ready for Pickup -> Completed','::1','2026-11-19 18:00:41'),(91,12,'order.status','WM261120-00035 Pending Payment -> Confirmed','::1','2026-11-19 18:01:44'),(92,12,'order.status','WM261120-00035 Confirmed -> Preparing','::1','2026-11-19 18:01:44'),(93,12,'order.status','WM261120-00035 Preparing -> Ready for Pickup','::1','2026-11-19 18:02:11'),(94,12,'payment.confirm_cash','WM261120-00035 -> Paid','::1','2026-11-19 18:02:15'),(95,12,'order.status','WM261120-00035 Ready for Pickup -> Completed','::1','2026-11-19 18:02:15'),(96,12,'login','','::1','2026-11-19 18:17:53'),(97,7,'login','','::1','2026-11-20 04:06:41'),(98,7,'payment.verify','WM261120-00040 -> Paid track=76D83F','::1','2026-11-20 04:14:12'),(99,7,'order.status','WM261120-00040 Confirmed -> Preparing','::1','2026-11-20 04:15:16'),(100,7,'order.status','WM261120-00040 Preparing -> Ready for Pickup','::1','2026-11-20 04:15:58'),(101,7,'order.status','WM261120-00040 Ready for Pickup -> Completed','::1','2026-11-20 04:16:03'),(102,1,'login','','::1','2026-11-20 04:43:24'),(103,2,'login','','::1','2026-11-23 15:40:40'),(104,NULL,'payment.webhook','WM261124-00042 -> Paid track=5D129C','::1','2026-11-23 16:37:54');
/*!40000 ALTER TABLE `activity_logs` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `categories`
--

DROP TABLE IF EXISTS `categories`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `categories` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `vendor_id` int(11) DEFAULT NULL,
  `name` varchar(60) NOT NULL,
  `icon` varchar(8) NOT NULL DEFAULT '',
  PRIMARY KEY (`id`),
  UNIQUE KEY `vendor_id` (`vendor_id`,`name`),
  CONSTRAINT `categories_ibfk_1` FOREIGN KEY (`vendor_id`) REFERENCES `vendors` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=6 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `categories`
--

LOCK TABLES `categories` WRITE;
/*!40000 ALTER TABLE `categories` DISABLE KEYS */;
INSERT INTO `categories` VALUES (1,NULL,'Rice Meals','🍚'),(2,NULL,'Burgers & Sandwiches','🍔'),(3,NULL,'Snacks','🍟'),(4,NULL,'Drinks','🥤'),(5,NULL,'Desserts','🍨');
/*!40000 ALTER TABLE `categories` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `foods`
--

DROP TABLE IF EXISTS `foods`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `foods` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `vendor_id` int(11) NOT NULL,
  `category_id` int(11) DEFAULT NULL,
  `name` varchar(100) NOT NULL,
  `description` varchar(255) NOT NULL DEFAULT '',
  `price` decimal(10,2) NOT NULL CHECK (`price` > 0),
  `image` varchar(120) DEFAULT NULL,
  `image_path` varchar(255) DEFAULT NULL,
  `thumb_path` varchar(255) DEFAULT NULL,
  `avg_color` varchar(9) DEFAULT NULL,
  `lqip` text DEFAULT NULL,
  `stock_qty` int(11) DEFAULT NULL,
  `is_available` tinyint(1) NOT NULL DEFAULT 1,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `vendor_id` (`vendor_id`,`category_id`),
  KEY `category_id` (`category_id`),
  KEY `idx_foods_avail` (`is_available`),
  CONSTRAINT `foods_ibfk_1` FOREIGN KEY (`vendor_id`) REFERENCES `vendors` (`id`) ON DELETE CASCADE,
  CONSTRAINT `foods_ibfk_2` FOREIGN KEY (`category_id`) REFERENCES `categories` (`id`) ON DELETE SET NULL,
  CONSTRAINT `chk_foods_stock` CHECK (`stock_qty` is null or `stock_qty` >= 0)
) ENGINE=InnoDB AUTO_INCREMENT=15 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `foods`
--

LOCK TABLES `foods` WRITE;
/*!40000 ALTER TABLE `foods` DISABLE KEYS */;
INSERT INTO `foods` VALUES (1,2,1,'Tapsilog','Beef tapa, garlic rice and egg.',85.00,NULL,'uploads/menu/2/1-tapsilog.webp','uploads/menu/2/1-tapsilog-thumb.webp','#745b47','data:image/webp;base64,UklGRnQAAABXRUJQVlA4IGgAAAAQAgCdASoQAAwAA8BgJaACdADjRNnF9KSAAP7azAhVBItcvwv53+7+xmcWoOJTpB+rUWuaEmfDiz2LOt3n3GlreE73InIqtfTHXBnqCmqlQ/RxHBPSHqsFH2hqRcDsi2Y9WVh9nAAAAA==',NULL,1,'2026-11-16 17:14:36'),(2,2,1,'Chicken Adobo','Classic adobo with steamed rice.',75.00,NULL,'uploads/menu/2/2-chicken-adobo.webp','uploads/menu/2/2-chicken-adobo-thumb.webp','#664732','data:image/webp;base64,UklGRngAAABXRUJQVlA4IGwAAAAwAgCdASoQAAwAA8BgJZgCdAYsZTSy8I80YAD+0WWVjK/M7nGZUDQ/gV1AAOnZ9LXgMlEG108r5vamy007c8R5QAWdRFU8p3d9KAxkstl2UKNtEYfevbKCe7xjgV0yniimyHS5dJXdGBYAAAA=',NULL,1,'2026-11-16 17:14:36'),(3,2,1,'Pork Sinigang','Sour tamarind soup with pork.',90.00,NULL,'uploads/menu/2/3-pork-sinigang.webp','uploads/menu/2/3-pork-sinigang-thumb.webp','#7e5c33','data:image/webp;base64,UklGRnoAAABXRUJQVlA4IG4AAABQAgCdASoQAAwAA8BgJbACdAYuvsPY6CATMsAA/nkZdv8Ul+JCfJOtV9Q0iEtq9TyKDArNI/8+CRpm734wXPsUhzawD6q8N1WXM4ZHndqsXzC8uhO6JaKjmCGEtL5eKB7D9ka+mpV7BurpDVAAAA==',NULL,1,'2026-11-16 17:14:36'),(4,2,4,'Iced Tea','Refreshing house iced tea.',25.00,NULL,'uploads/menu/2/4-iced-tea.webp','uploads/menu/2/4-iced-tea-thumb.webp','#946e4a','data:image/webp;base64,UklGRn4AAABXRUJQVlA4IHIAAAAQAgCdASoQAAwAA8BgJbACdDsAARKaDHcAAP09Kn2qI0Gf1ZqnFjwQO3uH1dF/f5SC2uGTVIlSfrOVBLFbq3DF2iyWIjBepw4emfT/rkPojw997UqbvOeT156kiWbkHLdVHmXMkkDiNS7Luhczh39QAAA=',NULL,1,'2026-11-16 17:14:36'),(5,3,2,'Cheeseburger','Beef patty with melted cheese.',65.00,NULL,'uploads/menu/3/5-cheeseburger.webp','uploads/menu/3/5-cheeseburger-thumb.webp','#704b3b','data:image/webp;base64,UklGRlwAAABXRUJQVlA4IFAAAAAQAgCdASoQAAwAA8BgJbACdAEPhvxiBZToAP7i/ASrPB0bvI9TH3QCR+4J6h46Yy0C+8sVpX2G9I4BuMzMg4z5TjW1IS8pZvvE/Ztr7RrwAA==',NULL,1,'2026-11-16 17:14:36'),(6,3,2,'Double Burger','Two patties, extra juicy.',95.00,NULL,'uploads/menu/3/6-double-burger.webp','uploads/menu/3/6-double-burger-thumb.webp','#8e5a2a','data:image/webp;base64,UklGRoAAAABXRUJQVlA4IHQAAABQAgCdASoQAAwAA8BgJbACdAYstqnquubSJoAA/t37i15krP+SMaJzkh/QEyj6FywU51XGh+US6sw0lC0pdjasHIRNBwUzHTVFdhGKPVAnOQGk9aZMOblOWtP0aXD6e1S6Law08CDzqtzXG9Hdqdjj0IAAAA==',NULL,1,'2026-11-16 17:14:36'),(7,3,3,'French Fries','Crispy golden fries.',45.00,NULL,'uploads/menu/3/7-french-fries.webp','uploads/menu/3/7-french-fries-thumb.webp','#b97e36','data:image/webp;base64,UklGRoAAAABXRUJQVlA4IHQAAABQAgCdASoQAAwAA8BgJbACdLoAEIsXm81pxGAAzjV/vTf4PhPAGGPL6fcsXFL1BhHvtcITGVAA/1/IFRX8D9NfA4qbF2munfBqxD4KcM7xky5FW8vf5tnqVZtWdL/+XGGnqnTojqUicmn4+JjnC90+LAAAAA==',NULL,1,'2026-11-16 17:14:36'),(8,3,4,'Soda','Chilled soft drink.',30.00,NULL,'uploads/menu/3/8-soda.webp','uploads/menu/3/8-soda-thumb.webp','#4c3027','data:image/webp;base64,UklGRlwAAABXRUJQVlA4IFAAAADwAQCdASoQAAwAA8BgJaACdADC4GkSGgAA/vXKZNUPQaDO9z2yqxxtrIOgV6u6nyxNeWIYMImjDT126WbLQ0CHwPhrmd5JYnhZRPDEIsAAAA==',NULL,1,'2026-11-16 17:14:36'),(9,4,5,'Halo-Halo','Shaved ice with sweet toppings.',60.00,NULL,NULL,NULL,NULL,NULL,NULL,1,'2026-11-16 17:14:36'),(10,4,3,'Banana Cue','Caramelized fried banana.',20.00,NULL,NULL,NULL,NULL,NULL,NULL,1,'2026-11-16 17:14:36'),(11,4,5,'Leche Flan','Creamy caramel custard.',40.00,NULL,NULL,NULL,NULL,NULL,NULL,0,'2026-11-16 17:14:36'),(12,1,2,'hatdog','hatdog',20.00,NULL,NULL,NULL,NULL,NULL,NULL,1,'2026-11-17 16:26:00'),(13,6,3,'kangkong chips','chips ni josh',1000.00,NULL,NULL,NULL,NULL,NULL,NULL,1,'2026-11-17 18:39:24'),(14,7,3,'kangkong chips','ni josh',10.00,NULL,NULL,NULL,NULL,NULL,NULL,1,'2026-11-19 16:59:51');
/*!40000 ALTER TABLE `foods` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `notifications`
--

DROP TABLE IF EXISTS `notifications`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `notifications` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `user_id` int(11) NOT NULL,
  `order_id` int(11) DEFAULT NULL,
  `message` varchar(200) NOT NULL,
  `is_read` tinyint(1) NOT NULL DEFAULT 0,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `user_id` (`user_id`,`is_read`),
  CONSTRAINT `notifications_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=84 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `notifications`
--

LOCK TABLES `notifications` WRITE;
/*!40000 ALTER TABLE `notifications` DISABLE KEYS */;
INSERT INTO `notifications` VALUES (1,7,5,'New order WM261117-00005 (Dine-In) - ₱75.00',0,'2026-11-17 06:58:48'),(2,7,6,'New order WM261117-00006 (Dine-In) - ₱25.00',0,'2026-11-17 06:59:27'),(3,7,7,'New order WM261118-00007 (Dine-In) - ₱25.00',0,'2026-11-17 16:43:48'),(4,2,8,'New order WM261118-00008 (Dine-In) - ₱20.00',0,'2026-11-17 16:45:16'),(5,2,8,'Order WM261118-00008 is now: Confirmed',0,'2026-11-17 16:45:29'),(6,2,8,'Order WM261118-00008 is now: Preparing',0,'2026-11-17 16:45:29'),(7,2,8,'Order WM261118-00008 is now: Ready for Pickup',0,'2026-11-17 16:45:35'),(8,2,8,'Payment for WM261118-00008: Paid',0,'2026-11-17 16:49:17'),(9,2,8,'Order WM261118-00008 is now: Completed',0,'2026-11-17 16:49:27'),(10,7,9,'New order WM261118-00009 (Dine-In) - ₱25.00',0,'2026-11-17 17:55:50'),(11,2,9,'Order WM261118-00009 is now: Confirmed',0,'2026-11-17 18:06:03'),(12,2,9,'Order WM261118-00009 is now: Preparing',0,'2026-11-17 18:06:03'),(13,2,7,'Order WM261118-00007 is now: Confirmed',0,'2026-11-17 18:06:06'),(14,2,7,'Order WM261118-00007 is now: Preparing',0,'2026-11-17 18:06:06'),(15,7,10,'New order WM261118-00010 (Dine-In) - ₱90.00',0,'2026-11-17 18:07:12'),(16,7,11,'New order WM261118-00011 (Dine-In) - ₱75.00',0,'2026-11-17 18:11:29'),(17,2,11,'Order WM261118-00011 is now: Confirmed',0,'2026-11-17 18:11:45'),(18,2,11,'Order WM261118-00011 is now: Preparing',0,'2026-11-17 18:11:45'),(19,7,12,'New order WM261118-00012 (Dine-In) - ₱85.00',0,'2026-11-17 18:29:06'),(20,8,13,'New order WM261118-00013 (Dine-In) - ₱130.00',0,'2026-11-17 18:29:06'),(21,7,14,'New order WM261118-00014 (Dine-In) - ₱25.00',0,'2026-11-17 18:31:50'),(22,8,15,'New order WM261118-00015 (Dine-In) - ₱95.00',0,'2026-11-17 18:31:50'),(23,2,16,'New order WM261118-00016 (Dine-In) - ₱40.00',0,'2026-11-17 18:31:50'),(24,7,17,'New order WM261118-00017 (Dine-In) - ₱25.00',0,'2026-11-17 18:33:41'),(25,8,18,'New order WM261118-00018 (Dine-In) - ₱45.00',0,'2026-11-17 18:33:41'),(26,7,19,'New order WM261118-00019 (Dine-In) - ₱85.00',0,'2026-11-17 18:39:56'),(27,11,20,'New order WM261118-00020 (Dine-In) - ₱1,000.00',0,'2026-11-17 18:39:56'),(28,2,20,'Order WM261118-00020 is now: Confirmed',0,'2026-11-17 18:40:17'),(29,2,20,'Order WM261118-00020 is now: Preparing',0,'2026-11-17 18:40:17'),(30,2,20,'Order WM261118-00020 is now: Ready for Pickup',0,'2026-11-17 18:40:19'),(31,2,20,'Payment for WM261118-00020: Paid',0,'2026-11-17 18:40:28'),(32,2,20,'Order WM261118-00020 is now: Completed',0,'2026-11-17 18:40:34'),(33,7,21,'New order WM261118-00021 (Dine-In) - ₱25.00',0,'2026-11-17 18:52:15'),(34,2,22,'New order WM261118-00022 (Dine-In) - ₱20.00',0,'2026-11-17 19:01:56'),(35,7,23,'New order WM261118-00023 (Dine-In) - ₱90.00',0,'2026-11-17 19:02:26'),(36,11,24,'New order WM261118-00024 (Dine-In) - ₱1,000.00',0,'2026-11-17 19:02:26'),(37,7,25,'New order WM261118-00025 (Dine-In) - ₱25.00',0,'2026-11-17 19:08:13'),(38,11,26,'New order WM261118-00026 (Dine-In) - ₱1,000.00',0,'2026-11-17 19:08:13'),(39,2,27,'New order WM261120-00027 (Take-Out) - ₱20.00',0,'2026-11-19 16:20:22'),(40,2,27,'Payment ref 154786354678 submitted for WM261120-00027',0,'2026-11-19 16:20:47'),(41,12,28,'New order WM261120-00028 (Dine-In) - ₱10.00',0,'2026-11-19 17:01:33'),(42,12,29,'New order WM261120-00029 (Dine-In) - ₱10.00',0,'2026-11-19 17:37:29'),(43,7,30,'New order WM261120-00030 (Take-Out) - ₱25.00',0,'2026-11-19 17:48:20'),(44,11,31,'New order WM261120-00031 (Take-Out) - ₱1,000.00',0,'2026-11-19 17:49:28'),(45,12,32,'New order WM261120-00032 (Dine-In) - ₱10.00',0,'2026-11-19 17:50:07'),(46,12,32,'Payment ref 6845311653 submitted for WM261120-00032',0,'2026-11-19 17:50:55'),(47,12,29,'Order WM261120-00029 is now: Cancelled',0,'2026-11-19 17:51:17'),(48,12,32,'Order WM261120-00032 is now: Confirmed',0,'2026-11-19 17:51:35'),(49,12,32,'Order WM261120-00032 is now: Preparing',0,'2026-11-19 17:51:35'),(50,12,32,'Order WM261120-00032 is now: Ready for Pickup',0,'2026-11-19 17:51:43'),(51,12,32,'Payment for WM261120-00032: Paid',0,'2026-11-19 17:51:49'),(52,12,32,'Order WM261120-00032 is now: Completed',0,'2026-11-19 17:51:51'),(53,12,33,'New order WM261120-00033 (Dine-In) - ₱10.00',0,'2026-11-19 17:58:39'),(54,12,33,'Payment ref 456125479765 submitted for WM261120-00033',0,'2026-11-19 17:58:54'),(55,12,33,'Payment for WM261120-00033: Paid',0,'2026-11-19 17:59:28'),(56,12,33,'Order WM261120-00033 is now: Preparing',0,'2026-11-19 17:59:41'),(57,12,33,'Order WM261120-00033 is now: Ready for Pickup',0,'2026-11-19 17:59:44'),(58,12,33,'Order WM261120-00033 is now: Completed',0,'2026-11-19 17:59:45'),(59,12,34,'New order WM261120-00034 (Dine-In) - ₱10.00',0,'2026-11-19 18:00:11'),(60,12,34,'Order WM261120-00034 is now: Confirmed',0,'2026-11-19 18:00:28'),(61,12,34,'Order WM261120-00034 is now: Preparing',0,'2026-11-19 18:00:28'),(62,12,34,'Order WM261120-00034 is now: Ready for Pickup',0,'2026-11-19 18:00:37'),(63,12,34,'Payment for WM261120-00034: Paid',0,'2026-11-19 18:00:41'),(64,12,34,'Order WM261120-00034 is now: Completed',0,'2026-11-19 18:00:41'),(65,12,35,'New order WM261120-00035 (Dine-In) - ₱10.00',0,'2026-11-19 18:01:09'),(66,12,35,'Order WM261120-00035 is now: Confirmed',0,'2026-11-19 18:01:44'),(67,12,35,'Order WM261120-00035 is now: Preparing',0,'2026-11-19 18:01:44'),(68,12,35,'Order WM261120-00035 is now: Ready for Pickup',0,'2026-11-19 18:02:11'),(69,12,35,'Payment for WM261120-00035: Paid',0,'2026-11-19 18:02:15'),(70,12,35,'Order WM261120-00035 is now: Completed',0,'2026-11-19 18:02:15'),(71,7,36,'New order WM261120-00036 (Dine-In) - ₱75.00',0,'2026-11-20 03:46:34'),(72,7,37,'New order WM261120-00037 (Dine-In) - ₱25.00',0,'2026-11-20 04:03:54'),(73,7,38,'New order WM261120-00038 (Dine-In) - ₱90.00',0,'2026-11-20 04:07:18'),(74,7,39,'New order WM261120-00039 (Dine-In) - ₱85.00',0,'2026-11-20 04:08:19'),(75,7,40,'New order WM261120-00040 (Dine-In) - ₱85.00',0,'2026-11-20 04:13:02'),(76,7,40,'Payment ref 7798465143651487 submitted for WM261120-00040',0,'2026-11-20 04:13:48'),(77,7,41,'New order WM261124-00041 (Take-Out) - ₱25.00',0,'2026-11-23 16:02:30'),(78,7,42,'New order WM261124-00042 (Dine-In) - ₱25.00',0,'2026-11-23 16:37:46'),(79,7,42,'GCash payment verified for WM261124-00042 (Track: 5D129C)',0,'2026-11-23 16:37:54'),(80,7,43,'New order WM261124-00043 (Dine-In) - ₱25.00',0,'2026-11-23 16:39:42'),(81,7,52,'New order WM261128-00052 (Take-Out) - ₱375.00',0,'2026-11-28 12:17:55'),(82,2,53,'New order WM261128-00053 (Take-Out) - ₱20.00',0,'2026-11-28 12:17:55'),(83,7,54,'New cash order WM261128-00054 (Dine-In) - ₱110.00',0,'2026-11-28 14:52:50');
/*!40000 ALTER TABLE `notifications` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `order_items`
--

DROP TABLE IF EXISTS `order_items`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `order_items` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `order_id` int(11) NOT NULL,
  `food_id` int(11) DEFAULT NULL,
  `name` varchar(100) NOT NULL,
  `unit_price` decimal(10,2) NOT NULL,
  `qty` int(11) NOT NULL,
  `line_total` decimal(10,2) NOT NULL,
  PRIMARY KEY (`id`),
  KEY `order_id` (`order_id`),
  KEY `food_id` (`food_id`),
  CONSTRAINT `order_items_ibfk_1` FOREIGN KEY (`order_id`) REFERENCES `orders` (`id`) ON DELETE CASCADE,
  CONSTRAINT `order_items_ibfk_2` FOREIGN KEY (`food_id`) REFERENCES `foods` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB AUTO_INCREMENT=73 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `order_items`
--

LOCK TABLES `order_items` WRITE;
/*!40000 ALTER TABLE `order_items` DISABLE KEYS */;
INSERT INTO `order_items` VALUES (1,1,1,'Tapsilog',85.00,2,170.00),(2,2,2,'Chicken Adobo',75.00,1,75.00),(3,2,4,'Iced Tea',25.00,1,25.00),(4,3,3,'Pork Sinigang',90.00,1,90.00),(5,4,5,'Cheeseburger',65.00,2,130.00),(6,4,7,'French Fries',45.00,1,45.00),(7,5,2,'Chicken Adobo',75.00,1,75.00),(8,6,4,'Iced Tea',25.00,1,25.00),(9,7,4,'Iced Tea',25.00,1,25.00),(10,8,12,'hatdog',20.00,1,20.00),(11,9,4,'Iced Tea',25.00,1,25.00),(12,10,3,'Pork Sinigang',90.00,1,90.00),(13,11,2,'Chicken Adobo',75.00,1,75.00),(14,12,1,'Tapsilog',85.00,1,85.00),(15,13,5,'Cheeseburger',65.00,2,130.00),(16,14,4,'Iced Tea',25.00,1,25.00),(17,15,6,'Double Burger',95.00,1,95.00),(18,16,12,'hatdog',20.00,2,40.00),(19,17,4,'Iced Tea',25.00,1,25.00),(20,18,7,'French Fries',45.00,1,45.00),(21,19,1,'Tapsilog',85.00,1,85.00),(22,20,13,'kangkong chips',1000.00,1,1000.00),(23,21,4,'Iced Tea',25.00,1,25.00),(24,22,12,'hatdog',20.00,1,20.00),(25,23,3,'Pork Sinigang',90.00,1,90.00),(26,24,13,'kangkong chips',1000.00,1,1000.00),(27,25,4,'Iced Tea',25.00,1,25.00),(28,26,13,'kangkong chips',1000.00,1,1000.00),(29,27,12,'hatdog',20.00,1,20.00),(30,28,14,'kangkong chips',10.00,1,10.00),(31,29,14,'kangkong chips',10.00,1,10.00),(32,30,4,'Iced Tea',25.00,1,25.00),(33,31,13,'kangkong chips',1000.00,1,1000.00),(34,32,14,'kangkong chips',10.00,1,10.00),(35,33,14,'kangkong chips',10.00,1,10.00),(36,34,14,'kangkong chips',10.00,1,10.00),(37,35,14,'kangkong chips',10.00,1,10.00),(38,36,2,'Chicken Adobo',75.00,1,75.00),(39,37,4,'Iced Tea',25.00,1,25.00),(40,38,3,'Pork Sinigang',90.00,1,90.00),(41,39,1,'Tapsilog',85.00,1,85.00),(42,40,1,'Tapsilog',85.00,1,85.00),(43,41,4,'Iced Tea',25.00,1,25.00),(44,42,4,'Iced Tea',25.00,1,25.00),(45,43,4,'Iced Tea',25.00,1,25.00),(66,52,1,'Tapsilog',85.00,1,85.00),(67,52,2,'Chicken Adobo',75.00,2,150.00),(68,52,3,'Pork Sinigang',90.00,1,90.00),(69,52,4,'Iced Tea',25.00,2,50.00),(70,53,12,'hatdog',20.00,1,20.00),(71,54,1,'Tapsilog',85.00,1,85.00),(72,54,4,'Iced Tea',25.00,1,25.00);
/*!40000 ALTER TABLE `order_items` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `orders`
--

DROP TABLE IF EXISTS `orders`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `orders` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `order_no` varchar(30) NOT NULL,
  `track_code` char(6) DEFAULT NULL,
  `order_code` varchar(24) DEFAULT NULL,
  `checkout_token` char(16) DEFAULT NULL,
  `vendor_id` int(11) NOT NULL,
  `user_id` int(11) DEFAULT NULL,
  `customer_name` varchar(100) NOT NULL,
  `order_type` enum('Dine-In','Take-Out') NOT NULL,
  `order_status` enum('Pending Payment','Confirmed','Preparing','Ready for Pickup','Completed','Cancelled') NOT NULL DEFAULT 'Pending Payment',
  `payment_method` varchar(20) NOT NULL,
  `payment_status` enum('Unpaid','Pending','Pending Verification','submitted','Paid','Failed','Rejected','Refunded') NOT NULL DEFAULT 'Unpaid',
  `voucher_id` int(11) DEFAULT NULL,
  `voucher_code` varchar(32) DEFAULT NULL,
  `subtotal` decimal(10,2) NOT NULL,
  `discount_amount` decimal(8,2) NOT NULL DEFAULT 0.00,
  `discount_total` decimal(8,2) NOT NULL DEFAULT 0.00,
  `total` decimal(10,2) NOT NULL,
  `cancel_reason` varchar(200) DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `order_no` (`order_no`),
  KEY `vendor_id` (`vendor_id`,`order_status`),
  KEY `user_id` (`user_id`),
  KEY `idx_orders_track` (`track_code`),
  KEY `idx_orders_created` (`created_at`),
  KEY `idx_orders_vendor_pay` (`vendor_id`,`payment_status`),
  KEY `idx_orders_token` (`checkout_token`),
  CONSTRAINT `orders_ibfk_1` FOREIGN KEY (`vendor_id`) REFERENCES `vendors` (`id`),
  CONSTRAINT `orders_ibfk_2` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB AUTO_INCREMENT=55 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `orders`
--

LOCK TABLES `orders` WRITE;
/*!40000 ALTER TABLE `orders` DISABLE KEYS */;
INSERT INTO `orders` VALUES (1,'WM261116-00001','B9B229',NULL,'F0DDA80119B6BC6F',2,NULL,'Juan D.','Dine-In','Preparing','cash','Unpaid',NULL,NULL,170.00,0.00,0.00,170.00,NULL,'2026-11-16 17:14:36','2026-11-20 03:57:19'),(2,'WM261116-00002','887957',NULL,'271CFB69D577DD49',2,NULL,'Maria S.','Take-Out','Preparing','gcash','Paid',NULL,NULL,100.00,0.00,0.00,100.00,NULL,'2026-11-16 17:14:36','2026-11-20 03:57:19'),(3,'WM261116-00003','1F9755',NULL,'3809C9AB4C5640A7',2,NULL,'Ana R.','Dine-In','Completed','cash','Paid',NULL,NULL,90.00,0.00,0.00,90.00,NULL,'2026-11-16 17:14:36','2026-11-20 03:57:19'),(4,'WM261116-00004','0F1312',NULL,'EDE431193F09A76B',3,NULL,'Pedro L.','Dine-In','Ready for Pickup','cash','Paid',NULL,NULL,175.00,0.00,0.00,175.00,NULL,'2026-11-16 17:14:36','2026-11-20 03:57:19'),(5,'WM261117-00005','F7B0ED',NULL,'BE1E8D6174199D5F',2,NULL,'John Carl','Dine-In','Preparing','gcash','Unpaid',NULL,NULL,75.00,0.00,0.00,75.00,NULL,'2026-11-17 06:58:48','2026-11-20 03:57:19'),(6,'WM261117-00006','DD032D',NULL,'4E36CFA8724D2037',2,NULL,'John Carl','Dine-In','Preparing','cash','Unpaid',NULL,NULL,25.00,0.00,0.00,25.00,NULL,'2026-11-17 06:59:27','2026-11-20 03:57:19'),(7,'WM261118-00007','0B4F4C',NULL,'6594CE13BFE855EF',2,2,'aga moolah','Dine-In','Preparing','gcash','Unpaid',NULL,NULL,25.00,0.00,0.00,25.00,NULL,'2026-11-17 16:43:48','2026-11-20 03:57:19'),(8,'WM261118-00008','12B2B4',NULL,'9A2E4B73D778636A',1,2,'aga moolah','Dine-In','Completed','gcash','Paid',NULL,NULL,20.00,0.00,0.00,20.00,NULL,'2026-11-17 16:45:16','2026-11-20 03:57:19'),(9,'WM261118-00009','5A1EFD',NULL,'B193FCECA8F0883F',2,2,'aga moolah','Dine-In','Preparing','cash','Unpaid',NULL,NULL,25.00,0.00,0.00,25.00,NULL,'2026-11-17 17:55:50','2026-11-20 03:57:19'),(10,'WM261118-00010','6CE1AA',NULL,'45847DBAC7684050',2,2,'aga moolah','Dine-In','Pending Payment','cash','Unpaid',NULL,NULL,90.00,0.00,0.00,90.00,NULL,'2026-11-17 18:07:12','2026-11-20 03:57:19'),(11,'WM261118-00011','47A5A8',NULL,'F47511F2C1BAA88F',2,2,'jc','Dine-In','Preparing','cash','Unpaid',NULL,NULL,75.00,0.00,0.00,75.00,NULL,'2026-11-17 18:11:29','2026-11-20 03:57:19'),(12,'WM261118-00012','569B31',NULL,'025D70AB0E3BE566',2,NULL,'Multi Stall Tester','Dine-In','Pending Payment','cash','Unpaid',NULL,NULL,85.00,0.00,0.00,85.00,NULL,'2026-11-17 18:29:06','2026-11-20 03:57:19'),(13,'WM261118-00013','569B31',NULL,'D733898C6D627CF4',3,NULL,'Multi Stall Tester','Dine-In','Pending Payment','cash','Unpaid',NULL,NULL,130.00,0.00,0.00,130.00,NULL,'2026-11-17 18:29:06','2026-11-20 03:57:19'),(14,'WM261118-00014','29F001',NULL,'8450EED74F928A05',2,2,'jc','Dine-In','Cancelled','gcash','Failed',NULL,NULL,25.00,0.00,0.00,25.00,'GCash payment timed out (15 mins)','2026-11-17 18:31:50','2026-11-28 10:37:48'),(15,'WM261118-00015','29F001',NULL,'80C3D076EBF42699',3,2,'jc','Dine-In','Cancelled','gcash','Failed',NULL,NULL,95.00,0.00,0.00,95.00,'GCash payment timed out (15 mins)','2026-11-17 18:31:50','2026-11-28 10:37:48'),(16,'WM261118-00016','29F001',NULL,'C88AE6EBE10039A9',1,2,'jc','Dine-In','Cancelled','gcash','Failed',NULL,NULL,40.00,0.00,0.00,40.00,'GCash payment timed out (15 mins)','2026-11-17 18:31:50','2026-11-28 10:37:48'),(17,'WM261118-00017','147D1D',NULL,'CE417CD1C2E8E932',2,2,'jc','Dine-In','Pending Payment','cash','Unpaid',NULL,NULL,25.00,0.00,0.00,25.00,NULL,'2026-11-17 18:33:41','2026-11-20 03:57:19'),(18,'WM261118-00018','147D1D',NULL,'0CEDE9961D32C7B8',3,2,'jc','Dine-In','Pending Payment','cash','Unpaid',NULL,NULL,45.00,0.00,0.00,45.00,NULL,'2026-11-17 18:33:41','2026-11-20 03:57:19'),(19,'WM261118-00019','A84E05',NULL,'2540992D523E482B',2,2,'jc','Dine-In','Pending Payment','cash','Unpaid',NULL,NULL,85.00,0.00,0.00,85.00,NULL,'2026-11-17 18:39:56','2026-11-20 03:57:19'),(20,'WM261118-00020','A84E05',NULL,'15B6A8A3975B248F',6,2,'jc','Dine-In','Completed','cash','Paid',NULL,NULL,1000.00,0.00,0.00,1000.00,NULL,'2026-11-17 18:39:56','2026-11-20 03:57:19'),(21,'WM261118-00021','AC3923',NULL,'3773C215A437B387',2,2,'jc','Dine-In','Pending Payment','cash','Unpaid',NULL,NULL,25.00,0.00,0.00,25.00,NULL,'2026-11-17 18:52:15','2026-11-20 03:57:19'),(22,'WM261118-00022','998DD9',NULL,'90BD6EDA636FDAAA',1,2,'jc','Dine-In','Cancelled','gcash','Failed',NULL,NULL,20.00,0.00,0.00,20.00,'GCash payment timed out (15 mins)','2026-11-17 19:01:56','2026-11-28 10:37:48'),(23,'WM261118-00023','5F848E',NULL,'C59255A729AC91EF',2,2,'jc','Dine-In','Cancelled','gcash','Failed',NULL,NULL,90.00,0.00,0.00,90.00,'GCash payment timed out (15 mins)','2026-11-17 19:02:26','2026-11-28 10:37:48'),(24,'WM261118-00024','5F848E',NULL,'24E90E1A1CE1069B',6,2,'jc','Dine-In','Cancelled','gcash','Failed',NULL,NULL,1000.00,0.00,0.00,1000.00,'GCash payment timed out (15 mins)','2026-11-17 19:02:26','2026-11-28 10:37:48'),(25,'WM261118-00025','ED0A3C',NULL,'CD9A3A6231E44E5F',2,2,'jc','Dine-In','Cancelled','gcash','Failed',NULL,NULL,25.00,0.00,0.00,25.00,'GCash payment timed out (15 mins)','2026-11-17 19:08:13','2026-11-28 10:37:48'),(26,'WM261118-00026','ED0A3C',NULL,'0D75B5098D2BA1B9',6,2,'jc','Dine-In','Cancelled','gcash','Failed',NULL,NULL,1000.00,0.00,0.00,1000.00,'GCash payment timed out (15 mins)','2026-11-17 19:08:13','2026-11-28 10:37:48'),(27,'WM261120-00027','607C85',NULL,'C80E2B71B198B69F',1,NULL,'jc','Take-Out','Completed','gcash','Paid',NULL,NULL,20.00,0.00,0.00,20.00,NULL,'2026-11-19 16:20:22','2026-11-20 03:57:19'),(28,'WM261120-00028','E550AF',NULL,'B02AC9DB66111A44',7,NULL,'jc','Dine-In','Cancelled','gcash','Unpaid',NULL,NULL,10.00,0.00,0.00,10.00,'Out of stock','2026-11-19 17:01:33','2026-11-20 03:57:19'),(29,'WM261120-00029','6CA51B',NULL,'2BE221B08A113FBA',7,12,'xan','Dine-In','Cancelled','gcash','Unpaid',NULL,NULL,10.00,0.00,0.00,10.00,'Out of stock','2026-11-19 17:37:29','2026-11-20 03:57:19'),(30,'WM261120-00030','1D5B47',NULL,'5C6CFBCE64A7B427',2,12,'xan','Take-Out','Cancelled','gcash','Failed',NULL,NULL,25.00,0.00,0.00,25.00,'GCash payment timed out (15 mins)','2026-11-19 17:48:20','2026-11-28 10:37:48'),(31,'WM261120-00031','3B7107',NULL,'AB85EF6BF08E7A82',6,12,'xan','Take-Out','Cancelled','gcash','Failed',NULL,NULL,1000.00,0.00,0.00,1000.00,'GCash payment timed out (15 mins)','2026-11-19 17:49:28','2026-11-28 10:37:48'),(32,'WM261120-00032','4D9241',NULL,'9FE4B000ABF8DBF8',7,12,'xan','Dine-In','Completed','gcash','Paid',NULL,NULL,10.00,0.00,0.00,10.00,NULL,'2026-11-19 17:50:07','2026-11-20 03:57:19'),(33,'WM261120-00033','79E332',NULL,'3259EB1E8F1614D4',7,12,'xan','Dine-In','Completed','gcash','Paid',NULL,NULL,10.00,0.00,0.00,10.00,NULL,'2026-11-19 17:58:39','2026-11-20 03:57:19'),(34,'WM261120-00034','D9CCC0',NULL,'41E8231147CA504D',7,12,'xan','Dine-In','Completed','cash','Paid',NULL,NULL,10.00,0.00,0.00,10.00,NULL,'2026-11-19 18:00:11','2026-11-20 03:57:19'),(35,'WM261120-00035','4E408A',NULL,'07E732EFD6F5DD9D',7,12,'xan','Dine-In','Completed','cash','Paid',NULL,NULL,10.00,0.00,0.00,10.00,NULL,'2026-11-19 18:01:09','2026-11-20 03:57:19'),(36,'WM261120-00036','C1AE55',NULL,'E2F89CA28BDD4A09',2,NULL,'jc','Dine-In','Cancelled','gcash','Failed',NULL,NULL,75.00,0.00,0.00,75.00,'GCash payment timed out (15 mins)','2026-11-20 03:46:34','2026-11-28 10:37:48'),(37,'WM261120-00037',NULL,NULL,'894832C9B32794E7',2,NULL,'jc','Dine-In','Cancelled','gcash','Failed',NULL,NULL,25.00,0.00,0.00,25.00,'GCash payment timed out (15 mins)','2026-11-20 04:03:54','2026-11-28 10:37:48'),(38,'WM261120-00038',NULL,NULL,'2E3B757B4ACF341C',2,NULL,'jc','Dine-In','Cancelled','gcash','Failed',NULL,NULL,90.00,0.00,0.00,90.00,'GCash payment timed out (15 mins)','2026-11-20 04:07:18','2026-11-28 10:37:48'),(39,'WM261120-00039',NULL,NULL,'6E654D9D7EFEE7F8',2,NULL,'jc','Dine-In','Cancelled','gcash','Failed',NULL,NULL,85.00,0.00,0.00,85.00,'GCash payment timed out (15 mins)','2026-11-20 04:08:19','2026-11-28 10:37:48'),(40,'WM261120-00040','76D83F',NULL,'09022B3FC53CDBED',2,NULL,'jc','Dine-In','Completed','gcash','Paid',NULL,NULL,85.00,0.00,0.00,85.00,NULL,'2026-11-20 04:13:02','2026-11-20 04:16:03'),(41,'WM261124-00041',NULL,NULL,'85B40B756EE94AA8',2,NULL,'hello','Take-Out','Pending Payment','cash','Unpaid',NULL,NULL,25.00,0.00,0.00,25.00,NULL,'2026-11-23 16:02:30','2026-11-23 16:02:30'),(42,'WM261124-00042','5D129C',NULL,'E18FBAEFD04B60B3',2,NULL,'jc','Dine-In','Confirmed','gcash','Paid',NULL,NULL,25.00,0.00,0.00,25.00,NULL,'2026-11-23 16:37:46','2026-11-23 16:37:54'),(43,'WM261124-00043',NULL,NULL,'20C2ACC92F379A99',2,NULL,'jc','Dine-In','Cancelled','gcash','Failed',NULL,NULL,25.00,0.00,0.00,25.00,'GCash payment timed out (15 mins)','2026-11-23 16:39:42','2026-11-28 10:37:48'),(52,'WM261128-00052',NULL,NULL,'E870D8E79BFF3A0D',2,NULL,'jc','Take-Out','Pending Payment','gcash','Pending',NULL,NULL,375.00,0.00,0.00,375.00,NULL,'2026-11-28 12:17:55','2026-11-28 12:17:55'),(53,'WM261128-00053',NULL,NULL,'E870D8E79BFF3A0D',1,NULL,'jc','Take-Out','Pending Payment','gcash','Pending',NULL,NULL,20.00,0.00,0.00,20.00,NULL,'2026-11-28 12:17:55','2026-11-28 12:17:55'),(54,'WM261128-00054',NULL,NULL,'D1CC5B903230B1EA',2,NULL,'jc','Dine-In','Pending Payment','cash','Unpaid',NULL,NULL,110.00,0.00,0.00,110.00,NULL,'2026-11-28 14:52:50','2026-11-28 14:52:50');
/*!40000 ALTER TABLE `orders` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `payments`
--

DROP TABLE IF EXISTS `payments`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `payments` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `order_id` int(11) NOT NULL,
  `method` varchar(20) NOT NULL,
  `order_code` varchar(24) DEFAULT NULL,
  `provider` varchar(30) NOT NULL DEFAULT 'manual',
  `checkout_id` varchar(120) DEFAULT NULL,
  `checkout_url` varchar(500) DEFAULT NULL,
  `amount` decimal(10,2) NOT NULL,
  `discount_amount` decimal(8,2) NOT NULL DEFAULT 0.00,
  `status` enum('Unpaid','Pending','Pending Verification','submitted','Paid','Failed','Rejected','Refunded') NOT NULL DEFAULT 'Unpaid',
  `reference` varchar(60) DEFAULT NULL,
  `proof_path` varchar(255) DEFAULT NULL,
  `reject_reason` varchar(200) DEFAULT NULL,
  `verified_by` int(11) DEFAULT NULL,
  `verified_at` datetime DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `order_id` (`order_id`),
  KEY `reference` (`reference`),
  KEY `idx_payments_checkout` (`checkout_id`),
  CONSTRAINT `payments_ibfk_1` FOREIGN KEY (`order_id`) REFERENCES `orders` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=47 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `payments`
--

LOCK TABLES `payments` WRITE;
/*!40000 ALTER TABLE `payments` DISABLE KEYS */;
INSERT INTO `payments` VALUES (1,1,'cash',NULL,'manual',NULL,NULL,170.00,0.00,'Unpaid',NULL,NULL,NULL,NULL,NULL),(2,2,'gcash',NULL,'manual',NULL,NULL,100.00,0.00,'Paid','GC-20260001',NULL,NULL,NULL,NULL),(3,3,'cash',NULL,'manual',NULL,NULL,90.00,0.00,'Paid',NULL,NULL,NULL,NULL,NULL),(4,4,'cash',NULL,'manual',NULL,NULL,175.00,0.00,'Paid',NULL,NULL,NULL,NULL,NULL),(5,5,'gcash',NULL,'manual',NULL,NULL,75.00,0.00,'Unpaid',NULL,NULL,NULL,NULL,NULL),(6,6,'cash',NULL,'manual',NULL,NULL,25.00,0.00,'Unpaid',NULL,NULL,NULL,NULL,NULL),(7,7,'gcash',NULL,'manual',NULL,NULL,25.00,0.00,'Unpaid',NULL,NULL,NULL,NULL,NULL),(8,8,'gcash',NULL,'manual',NULL,NULL,20.00,0.00,'Paid','154786354678',NULL,NULL,2,'2026-11-18 00:49:17'),(9,9,'cash',NULL,'manual',NULL,NULL,25.00,0.00,'Unpaid',NULL,NULL,NULL,NULL,NULL),(10,10,'cash',NULL,'manual',NULL,NULL,90.00,0.00,'Unpaid',NULL,NULL,NULL,NULL,NULL),(11,11,'cash',NULL,'manual',NULL,NULL,75.00,0.00,'Unpaid',NULL,NULL,NULL,NULL,NULL),(12,12,'cash',NULL,'manual',NULL,NULL,85.00,0.00,'Unpaid',NULL,NULL,NULL,NULL,NULL),(13,13,'cash',NULL,'manual',NULL,NULL,130.00,0.00,'Unpaid',NULL,NULL,NULL,NULL,NULL),(14,14,'gcash',NULL,'manual',NULL,NULL,25.00,0.00,'Failed',NULL,NULL,NULL,NULL,NULL),(15,15,'gcash',NULL,'manual',NULL,NULL,95.00,0.00,'Failed',NULL,NULL,NULL,NULL,NULL),(16,16,'gcash',NULL,'manual',NULL,NULL,40.00,0.00,'Failed',NULL,NULL,NULL,NULL,NULL),(17,17,'cash',NULL,'manual',NULL,NULL,25.00,0.00,'Unpaid',NULL,NULL,NULL,NULL,NULL),(18,18,'cash',NULL,'manual',NULL,NULL,45.00,0.00,'Unpaid',NULL,NULL,NULL,NULL,NULL),(19,19,'cash',NULL,'manual',NULL,NULL,85.00,0.00,'Unpaid',NULL,NULL,NULL,NULL,NULL),(20,20,'cash',NULL,'manual',NULL,NULL,1000.00,0.00,'Paid',NULL,NULL,NULL,11,'2026-11-18 02:40:28'),(21,21,'cash',NULL,'manual',NULL,NULL,25.00,0.00,'Unpaid',NULL,NULL,NULL,NULL,NULL),(22,22,'gcash',NULL,'manual',NULL,NULL,20.00,0.00,'Failed',NULL,NULL,NULL,NULL,NULL),(23,23,'gcash',NULL,'manual',NULL,NULL,90.00,0.00,'Failed',NULL,NULL,NULL,NULL,NULL),(24,24,'gcash',NULL,'manual',NULL,NULL,1000.00,0.00,'Failed',NULL,NULL,NULL,NULL,NULL),(25,25,'gcash',NULL,'manual',NULL,NULL,25.00,0.00,'Failed',NULL,NULL,NULL,NULL,NULL),(26,26,'gcash',NULL,'manual',NULL,NULL,1000.00,0.00,'Failed',NULL,NULL,NULL,NULL,NULL),(27,27,'gcash',NULL,'manual',NULL,NULL,20.00,0.00,'Paid','154786354678',NULL,NULL,2,'2026-11-20 00:21:56'),(28,28,'gcash',NULL,'manual',NULL,NULL,10.00,0.00,'Unpaid',NULL,NULL,NULL,NULL,NULL),(29,29,'gcash',NULL,'manual',NULL,NULL,10.00,0.00,'Unpaid',NULL,NULL,NULL,NULL,NULL),(30,30,'gcash',NULL,'manual',NULL,NULL,25.00,0.00,'Failed',NULL,NULL,NULL,NULL,NULL),(31,31,'gcash',NULL,'manual',NULL,NULL,1000.00,0.00,'Failed',NULL,NULL,NULL,NULL,NULL),(32,32,'gcash',NULL,'manual',NULL,NULL,10.00,0.00,'Paid','6845311653',NULL,NULL,12,'2026-11-20 01:51:49'),(33,33,'gcash',NULL,'manual',NULL,NULL,10.00,0.00,'Paid','456125479765',NULL,NULL,12,'2026-11-20 01:59:28'),(34,34,'cash',NULL,'manual',NULL,NULL,10.00,0.00,'Paid',NULL,NULL,NULL,12,'2026-11-20 02:00:41'),(35,35,'cash',NULL,'manual',NULL,NULL,10.00,0.00,'Paid',NULL,NULL,NULL,12,'2026-11-20 02:02:15'),(36,36,'gcash',NULL,'manual',NULL,NULL,75.00,0.00,'Failed',NULL,NULL,NULL,NULL,NULL),(37,37,'gcash',NULL,'manual',NULL,NULL,25.00,0.00,'Failed',NULL,NULL,NULL,NULL,NULL),(38,38,'gcash',NULL,'manual',NULL,NULL,90.00,0.00,'Failed',NULL,NULL,NULL,NULL,NULL),(39,39,'gcash',NULL,'manual',NULL,NULL,85.00,0.00,'Failed',NULL,NULL,NULL,NULL,NULL),(40,40,'gcash',NULL,'manual',NULL,NULL,85.00,0.00,'Paid','7798465143651487',NULL,NULL,7,'2026-11-20 12:14:12'),(41,41,'cash',NULL,'manual',NULL,NULL,25.00,0.00,'Unpaid',NULL,NULL,NULL,NULL,NULL),(42,42,'gcash',NULL,'sandbox','GCS_3F9850389F14D2DD','gcash-pay.html?no=WM261124-00042&token=E18FBAEFD04B60B3&cid=GCS_3F9850389F14D2DD',25.00,0.00,'Paid','GCB3A9C69453',NULL,NULL,NULL,'2026-11-24 00:37:54'),(43,43,'gcash',NULL,'manual',NULL,NULL,25.00,0.00,'Failed',NULL,NULL,NULL,NULL,NULL),(44,52,'gcash',NULL,'gcash_sandbox','gc_sim_f6c24f50143068cafd1b','gcash-pay.html?no=WM261128-00052&token=E870D8E79BFF3A0D&cid=gc_sim_f6c24f50143068cafd1b',375.00,0.00,'Pending',NULL,NULL,NULL,NULL,NULL),(45,53,'gcash',NULL,'gcash_sandbox','gc_sim_abb873dcfaa8fdea4131','gcash-pay.html?no=WM261128-00053&token=E870D8E79BFF3A0D&cid=gc_sim_abb873dcfaa8fdea4131',20.00,0.00,'Pending',NULL,NULL,NULL,NULL,NULL),(46,54,'cash',NULL,'cash',NULL,NULL,110.00,0.00,'Unpaid',NULL,NULL,NULL,NULL,NULL);
/*!40000 ALTER TABLE `payments` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `settings`
--

DROP TABLE IF EXISTS `settings`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `settings` (
  `k` varchar(40) NOT NULL,
  `v` varchar(255) NOT NULL,
  PRIMARY KEY (`k`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `settings`
--

LOCK TABLES `settings` WRITE;
/*!40000 ALTER TABLE `settings` DISABLE KEYS */;
INSERT INTO `settings` VALUES ('canteen_name','WMSU Campus Canteen'),('close_time','18:00'),('gcash_name','WMSU Campus Canteen'),('gcash_number','0917 123 4567'),('maya_name','WMSU Campus Canteen'),('maya_number','0918 123 4567'),('open_time','07:00'),('pay_cash','1'),('pay_gcash','1'),('pay_maya','0');
/*!40000 ALTER TABLE `settings` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `users`
--

DROP TABLE IF EXISTS `users`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `users` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `name` varchar(100) NOT NULL,
  `email` varchar(150) NOT NULL,
  `password_hash` varchar(255) NOT NULL,
  `role` enum('vendor','admin') NOT NULL,
  `status` enum('active','pending','banned') NOT NULL DEFAULT 'active',
  `ban_reason` varchar(255) DEFAULT NULL,
  `banned_at` datetime DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `email` (`email`),
  KEY `idx_users_role_status` (`role`,`status`)
) ENGINE=InnoDB AUTO_INCREMENT=13 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `users`
--

LOCK TABLES `users` WRITE;
/*!40000 ALTER TABLE `users` DISABLE KEYS */;
INSERT INTO `users` VALUES (1,'xandrea','xandrea@wmsu.edu.ph','$2y$10$OBQDxY6.PXeKLyH.U0SsQuH/IpVZfe1py03AUxNwTMy/i5Ao2lNWu','admin','active',NULL,NULL,'2026-11-16 16:25:42'),(2,'aga moolah','aga@gmail.com','$2y$10$dDpwJQj5R7oohHH8tqs6dehpEsoNG194i6RY6cxYk3vuHLddX/3Oa','vendor','active',NULL,NULL,'2026-11-16 17:04:29'),(3,'WMSU Administrator','admin@wmsu.edu.ph','$2y$10$ucwQkp6IUP2zEFKDERbOUOHgQoIz8xhczUA4KD/bMw/3eS/LkFMz.','admin','active',NULL,NULL,'2026-11-16 17:14:35'),(7,'Nena Reyes','nena@wmsu.edu.ph','$2y$10$W/RvY3eSm4S5rxQo1O1Zp./x1M8usRvk6j/uCfwlqNhCQJw37DYUG','vendor','active',NULL,NULL,'2026-11-16 17:14:35'),(8,'Carlo Mendoza','burger@wmsu.edu.ph','$2y$10$4568uwKrkxVVeMsnxkVUgOdVsKHtVM9SQ4Lp4uCDRgh56QfAYbMbm','vendor','active',NULL,NULL,'2026-11-16 17:14:35'),(9,'Ana Lim','sweet@wmsu.edu.ph','$2y$10$jciYNjJxR.C3oeIEZMEdl.E66E4E0.jkm92/2Pu5LacnHcKppu.26','vendor','active',NULL,NULL,'2026-11-16 17:14:35'),(10,'Rico Valdez','pizza@wmsu.edu.ph','$2y$10$X9hZ2tHhvVd8luBnCHyfRucmf4AM4W1ePotgKonN9fYCDg4hwD1q2','vendor','active',NULL,NULL,'2026-11-16 17:14:36'),(11,'Ambilat Sa Pakiramdam','ambilat@gmail.com','$2y$10$Io8H8Gj3yGlOz5LOqi92TeUj9q4.98P7uPkjGbEJ6r9Bk5xhsstf.','vendor','active',NULL,NULL,'2026-11-17 18:37:21'),(12,'maria oh nana','practice@wmsu.edu.ph','$2y$10$/WdWu8rUYtenrimdc9OE6.wH2IpWSeXZSsWzwbJ6H.7pIX2pMUb3G','vendor','active',NULL,NULL,'2026-11-19 16:54:12');
/*!40000 ALTER TABLE `users` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `vendors`
--

DROP TABLE IF EXISTS `vendors`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `vendors` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `user_id` int(11) NOT NULL,
  `name` varchar(100) NOT NULL,
  `owner_name` varchar(100) NOT NULL,
  `description` varchar(255) NOT NULL DEFAULT '',
  `phone` varchar(20) NOT NULL,
  `gcash_number` varchar(30) NOT NULL DEFAULT '',
  `gcash_name` varchar(100) NOT NULL DEFAULT '',
  `gcash_qr` varchar(120) DEFAULT NULL,
  `gcash_enabled` tinyint(1) NOT NULL DEFAULT 0,
  `gcash_qr_path` varchar(255) DEFAULT NULL,
  `gcash_account_name` varchar(100) DEFAULT NULL,
  `maya_number` varchar(30) NOT NULL DEFAULT '',
  `maya_name` varchar(100) NOT NULL DEFAULT '',
  `banner` varchar(120) DEFAULT NULL,
  `status` enum('pending','active','suspended','rejected') NOT NULL DEFAULT 'pending',
  `is_open` tinyint(1) NOT NULL DEFAULT 1,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `user_id` (`user_id`),
  CONSTRAINT `vendors_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=8 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `vendors`
--

LOCK TABLES `vendors` WRITE;
/*!40000 ALTER TABLE `vendors` DISABLE KEYS */;
INSERT INTO `vendors` VALUES (1,2,'Aga\'s Campus Bite','aga moolah','Grilled hotdogs, silog rice bowls, and quick campus snacks cooked fresh to order.','09274430452','09274430452','aga',NULL,1,'uploads/qr/aga.png','XA****A KA*E G.','09274430452','aga',NULL,'active',1,'2026-11-16 17:04:29'),(2,7,'Aling Nena\'s Kitchen','Nena Reyes','Filipino rice meals and silog','09170000001','09170000001','Aling Nena\'s Kitchen',NULL,0,NULL,NULL,'09170000001','Aling Nena\'s Kitchen',NULL,'active',1,'2026-11-16 17:14:35'),(3,8,'Burger Hub','Carlo Mendoza','Burgers, fries and drinks','09170000002','09170000002','Burger Hub',NULL,0,NULL,NULL,'09170000002','Burger Hub',NULL,'active',1,'2026-11-16 17:14:35'),(4,9,'Sweet Corner','Ana Lim','Snacks, halo-halo and desserts','09170000003','09170000003','Sweet Corner',NULL,0,NULL,NULL,'09170000003','Sweet Corner',NULL,'active',0,'2026-11-16 17:14:35'),(5,10,'Pizza Corner','Rico Valdez','Pizza by the slice','09181112222','09181112222','Pizza Corner',NULL,0,NULL,NULL,'09181112222','Pizza Corner',NULL,'pending',1,'2026-11-16 17:14:36'),(6,11,'Ambilat Canteen','Ambilat Sa Pakiramdam','','09274430458','09274430458','Ambilat Canteen',NULL,0,NULL,NULL,'09274430458','Ambilat Canteen',NULL,'active',1,'2026-11-17 18:37:21'),(7,12,'Practice Vendor','maria oh nana','stall 3','09164922964','09111111111','mamamo','783fd45958423c947d25bf92.png',0,NULL,NULL,'','','7ab1a5263ea257298fb253d4.png','active',1,'2026-11-19 16:54:12');
/*!40000 ALTER TABLE `vendors` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `voucher_redemptions`
--

DROP TABLE IF EXISTS `voucher_redemptions`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `voucher_redemptions` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `voucher_id` int(11) NOT NULL,
  `order_id` int(11) NOT NULL,
  `customer_name` varchar(100) NOT NULL DEFAULT '',
  `device_id` varchar(64) NOT NULL DEFAULT '',
  `discount_amount` decimal(8,2) NOT NULL DEFAULT 0.00,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `idx_vr_voucher_created` (`voucher_id`,`created_at`),
  KEY `idx_vr_voucher_device` (`voucher_id`,`device_id`),
  KEY `idx_vr_voucher_cname` (`voucher_id`,`customer_name`),
  KEY `fk_vr_order` (`order_id`),
  CONSTRAINT `fk_vr_order` FOREIGN KEY (`order_id`) REFERENCES `orders` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_vr_voucher` FOREIGN KEY (`voucher_id`) REFERENCES `vouchers` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `voucher_redemptions`
--

LOCK TABLES `voucher_redemptions` WRITE;
/*!40000 ALTER TABLE `voucher_redemptions` DISABLE KEYS */;
/*!40000 ALTER TABLE `voucher_redemptions` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `vouchers`
--

DROP TABLE IF EXISTS `vouchers`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `vouchers` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `code` varchar(32) NOT NULL,
  `description` varchar(255) NOT NULL DEFAULT '',
  `discount_type` enum('percent','fixed') NOT NULL,
  `discount_value` decimal(8,2) NOT NULL,
  `max_discount` decimal(8,2) DEFAULT NULL,
  `min_spend` decimal(8,2) NOT NULL DEFAULT 0.00,
  `scope` enum('all','vendor') NOT NULL DEFAULT 'all',
  `vendor_id` int(11) DEFAULT NULL,
  `starts_at` datetime DEFAULT NULL,
  `expires_at` datetime DEFAULT NULL,
  `usage_limit` int(11) DEFAULT NULL,
  `per_customer_limit` int(11) NOT NULL DEFAULT 1,
  `per_customer_window` enum('ever','daily') NOT NULL DEFAULT 'ever',
  `used_count` int(11) NOT NULL DEFAULT 0,
  `is_active` tinyint(1) NOT NULL DEFAULT 1,
  `created_by` int(11) DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `code` (`code`),
  KEY `idx_vouchers_active_exp` (`is_active`,`expires_at`),
  KEY `idx_vouchers_vendor` (`vendor_id`),
  KEY `fk_vouchers_creator` (`created_by`),
  CONSTRAINT `fk_vouchers_creator` FOREIGN KEY (`created_by`) REFERENCES `users` (`id`) ON DELETE SET NULL,
  CONSTRAINT `fk_vouchers_vendor` FOREIGN KEY (`vendor_id`) REFERENCES `vendors` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=7 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `vouchers`
--

LOCK TABLES `vouchers` WRITE;
/*!40000 ALTER TABLE `vouchers` DISABLE KEYS */;
INSERT INTO `vouchers` VALUES (1,'WELCOME10','10% off across all stalls (up to Ôé▒30, min spend Ôé▒50)','percent',10.00,30.00,50.00,'all',NULL,'2026-11-29 20:31:20','2026-12-29 21:31:20',NULL,1,'ever',0,1,1,'2026-11-29 13:31:20'),(2,'SAVE20','Ôé▒20 off campus-wide orders of Ôé▒100 or more','fixed',20.00,NULL,100.00,'all',NULL,'2026-11-29 20:31:20','2027-01-28 21:31:20',200,1,'ever',0,1,1,'2026-11-29 13:31:20'),(3,'AGA15','15% off at Aga\'s Campus Bite (no minimum spend)','percent',15.00,NULL,0.00,'vendor',1,'2026-11-29 20:31:20','2026-12-29 21:31:20',NULL,1,'ever',0,1,2,'2026-11-29 13:31:20'),(4,'DRINKS5','Ôé▒5 off orders of Ôé▒25 or more (1 use per customer per day)','fixed',5.00,NULL,25.00,'all',NULL,'2026-11-29 20:31:20','2026-12-29 21:31:20',NULL,1,'daily',0,1,1,'2026-11-29 13:31:20'),(5,'EXPIRED01','Expired test promo (10% off)','percent',10.00,25.00,0.00,'all',NULL,'2026-10-30 21:31:20','2026-11-27 21:31:20',100,1,'ever',0,1,1,'2026-11-29 13:31:20'),(6,'OFF00','Inactive test promo (Ôé▒15 off)','fixed',15.00,NULL,0.00,'all',NULL,'2026-11-28 21:31:20','2026-12-29 21:31:20',100,1,'ever',0,0,1,'2026-11-29 13:31:20');
/*!40000 ALTER TABLE `vouchers` ENABLE KEYS */;
UNLOCK TABLES;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2026-11-29 23:42:02
