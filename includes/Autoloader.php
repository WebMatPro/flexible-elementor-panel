<?php

declare(strict_types=1);

namespace FEP;

if (! defined('ABSPATH')) {
	exit;
}

final class Autoloader
{
	public static function register(): void
	{
		spl_autoload_register(static function (string $class): void {
			if (strpos($class, 'FEP\\') !== 0) {
				return;
			}

			$relative = substr($class, 4);
			$file     = FEP_PATH . 'includes/' . str_replace('\\', '/', $relative) . '.php';

			if (is_readable($file)) {
				require_once $file;
			}
		});
	}
}
