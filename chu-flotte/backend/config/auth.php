<?php

return [
    'defaults' => [
        'guard'     => 'api',
        'passwords' => 'administrateurs',
    ],

    'guards' => [
        'web' => [
            'driver'   => 'session',
            'provider' => 'users',
        ],
        'api' => [
            'driver'   => 'jwt',
            'provider' => 'administrateurs',
        ],
    ],

    'providers' => [
        'users' => [
            'driver' => 'eloquent',
            'model'  => App\Models\Administrateur::class,
        ],
        'administrateurs' => [
            'driver' => 'eloquent',
            'model'  => App\Models\Administrateur::class,
        ],
    ],

    'passwords' => [
        'administrateurs' => [
            'provider' => 'administrateurs',
            'table'    => 'password_reset_tokens',
            'expire'   => 60,
            'throttle' => 60,
        ],
    ],

    'password_timeout' => 10800,
];
