CREATE TABLE `quantkit_progress` (
	`account` text PRIMARY KEY NOT NULL,
	`revision` integer NOT NULL,
	`state` text NOT NULL
);
