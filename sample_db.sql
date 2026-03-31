-- --------------------------------------------------------
-- Sample mysql database structure basic
-- --------------------------------------------------------

DROP TABLE IF EXISTS `user_permission_group`;
CREATE TABLE IF NOT EXISTS `user_permission_group` (
  `id` int UNSIGNED NOT NULL AUTO_INCREMENT,
  `del` bit(1) DEFAULT b'0',
  `adon` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `upon` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `adby` int DEFAULT NULL,
  `upby` int DEFAULT NULL,
  `name` varchar(256) DEFAULT NULL,
  `perm` varchar(512) DEFAULT NULL,
  `status` varchar(8) DEFAULT 'Active',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;


INSERT INTO `user_permission_group` (`adon`, `upon`, `adby`, `upby`, `name`, `perm`, `status`) VALUES
('2025-12-01 00:00:01', '2025-12-01 00:00:01', 1, 1, 'Main Admin', '[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32, 33, 34, 35, 36, 37, 38, 39, 40, 41, 42, 43, 44, 45, 46, 47, 48, 49, 50, 51, 52, 53, 54, 55, 56, 57, 58, 59, 60, 61, 62, 63, 64, 65, 66, 67, 68, 69, 70, 71, 72, 73, 74, 75, 76, 77, 78, 79, 80, 81, 82, 83, 84, 85, 86, 87, 88, 89, 90, 91, 92, 93, 94, 95, 96, 97, 98, 99, 100]', 'Active'),
('2025-12-01 00:00:01', '2025-12-01 00:00:01', 1, 1, 'Test Group', '[1, 2, 3, 4, 5, 6, 7, 8, 9, 10]', 'Active');


DROP TABLE IF EXISTS `user_permission_list`;
CREATE TABLE IF NOT EXISTS `user_permission_list` (
  `id` int UNSIGNED NOT NULL AUTO_INCREMENT,
  `del` bit(1) DEFAULT b'0',
  `adon` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `upon` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `adby` int DEFAULT NULL,
  `upby` int DEFAULT NULL,
  `name` varchar(256) DEFAULT NULL,
  `action` varchar(256) DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;


INSERT INTO `user_permission_list` (`adon`, `upon`, `adby`, `upby`, `name`, `action`) VALUES
('2025-12-01 00:00:01', '2025-12-01 00:00:01', 1, 1, 'Users List', 'View'),
('2025-12-01 00:00:01', '2025-12-01 00:00:01', 1, 1, 'Users List', 'Add'),
('2025-12-01 00:00:01', '2025-12-01 00:00:01', 1, 1, 'Users List', 'Edit'),
('2025-12-01 00:00:01', '2025-12-01 00:00:01', 1, 1, 'Users List', 'Delete'),
('2025-12-01 00:00:01', '2025-12-01 00:00:01', 1, 1, 'Permission Group', 'View'),
('2025-12-01 00:00:01', '2025-12-01 00:00:01', 1, 1, 'Permission Group', 'Add'),
('2025-12-01 00:00:01', '2025-12-01 00:00:01', 1, 1, 'Permission Group', 'Edit'),
('2025-12-01 00:00:01', '2025-12-01 00:00:01', 1, 1, 'Permission Group', 'Delete');


DROP TABLE IF EXISTS `user`;
CREATE TABLE IF NOT EXISTS `user` (
  `id` int UNSIGNED NOT NULL AUTO_INCREMENT,
  `del` bit(1) DEFAULT b'0',
  `adon` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `upon` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `adby` int DEFAULT NULL,
  `upby` int DEFAULT NULL,
  `name` varchar(64) DEFAULT NULL,
  `address` varchar(256) DEFAULT NULL,
  `email` varchar(256) DEFAULT NULL,
  `pass` varchar(256) DEFAULT NULL,
  `phone` varchar(32) DEFAULT NULL,
  `permid` int DEFAULT NULL,
  `jdate` date DEFAULT NULL,
  `rdate` date DEFAULT NULL,
  `status` varchar(32) DEFAULT 'Active',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

INSERT INTO `user` (`adon`, `upon`, `adby`, `upby`, `name`, `address`, `email`, `pass`, `phone`, `permid`, `jdate`, `rdate`, `status`) VALUES
('2025-12-01 00:00:01', '2025-12-01 00:00:01', 1, 1, 'Main Admin', 'Main Admin - Sample Address', 'mainadmin@nodesample.com', 'admin@123', '8330097349', 1, '2025-12-01', NULL, 'Active'),
('2025-12-01 00:00:01', '2025-12-01 00:00:01', 1, 1, 'Test User 1', 'Test User 1 - Sample Address', 'testuser1@nodesample.com', 'test@123', '8848143031', 1, '2025-12-01', NULL, 'Active');