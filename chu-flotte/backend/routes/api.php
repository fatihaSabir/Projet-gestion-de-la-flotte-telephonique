<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\SearchController;
use App\Http\Controllers\Api\StatistiquesController;
use App\Http\Controllers\Api\StructureController;
use App\Http\Controllers\Api\DivisionController;
use App\Http\Controllers\Api\ServiceController;
use App\Http\Controllers\Api\LigneTelephoneController;
use App\Http\Controllers\Api\TelephoneController;
use App\Http\Controllers\Api\MarcheController;
use App\Http\Controllers\Api\BonCommandeController;
use App\Http\Controllers\Api\AffectationController;
use App\Http\Controllers\Api\StockController;
use App\Http\Controllers\Api\AlerteController;
use App\Http\Controllers\Api\DashboardController;
use App\Http\Controllers\Api\PieceJointeController;

Route::post('/login', [AuthController::class, 'login']);

Route::middleware('auth.jwt')->group(function () {
    // Auth
    Route::post('/logout', [AuthController::class, 'logout']);
    Route::get('/me', [AuthController::class, 'me']);
    Route::post('/refresh', [AuthController::class, 'refresh']);

    // Dashboard
    Route::get('/dashboard', [DashboardController::class, 'index']);
    Route::get('/dashboard/stats', [DashboardController::class, 'stats']);

    // Structures
    Route::apiResource('structures', StructureController::class);
    Route::get('/structures/{structure}/divisions', [StructureController::class, 'divisions']);

    // Divisions
    Route::apiResource('divisions', DivisionController::class);
    Route::get('/divisions/{division}/services', [DivisionController::class, 'services']);

    // Services
    Route::apiResource('services', ServiceController::class);

    // Lignes téléphoniques
    Route::apiResource('lignes', LigneTelephoneController::class);
    Route::get('/lignes/{ligne}/historique', [LigneTelephoneController::class, 'historique']);
    Route::get('/lignes/search', [LigneTelephoneController::class, 'search'])->name('lignes.search');

    // Téléphones
    Route::apiResource('telephones', TelephoneController::class);
    Route::get('/telephones/disponibles', [TelephoneController::class, 'disponibles']);
    Route::get('/telephones/{telephone}/historique', [TelephoneController::class, 'historique']);
    Route::get('/telephones/search', [TelephoneController::class, 'search'])->name('telephones.search');
    Route::get('/telephones/export', [TelephoneController::class, 'export'])->name('telephones.export');

    // Pièces jointes
    Route::post('/telephones/{telephone}/pieces-jointes', [PieceJointeController::class, 'store']);
    Route::delete('/pieces-jointes/{pieceJointe}', [PieceJointeController::class, 'destroy']);
    Route::get('/pieces-jointes/{pieceJointe}/download', [PieceJointeController::class, 'download']);

    // Marchés
    Route::apiResource('marches', MarcheController::class);
    Route::get('/marches/{marche}/telephones', [MarcheController::class, 'telephones']);

    // Bons de commande
    Route::apiResource('bons-commande', BonCommandeController::class);
    Route::get('/bons-commande/{bon}/telephones', [BonCommandeController::class, 'telephones']);

    // Affectations
    Route::apiResource('affectations', AffectationController::class);
    Route::put('/affectations/{affectation}/cloturer', [AffectationController::class, 'cloturer']);
    Route::get('/affectations/export', [AffectationController::class, 'export'])->name('affectations.export');

    // Stock
    Route::get('/stock', [StockController::class, 'index']);
    Route::post('/stock/entree', [StockController::class, 'entree']);
    Route::post('/stock/sortie', [StockController::class, 'sortie']);
    Route::get('/stock/mouvements', [StockController::class, 'mouvements']);

    // Alertes
    Route::get('/alertes', [AlerteController::class, 'index']);
    Route::put('/alertes/{alerte}/lire', [AlerteController::class, 'marquerLue']);
    Route::put('/alertes/lire-toutes', [AlerteController::class, 'marquerToutesLues']);
    Route::delete('/alertes/{alerte}', [AlerteController::class, 'destroy']);

    // ── NOUVELLES ROUTES ────────────────────────────────────────────

    // Recherche avancée
    Route::get('/recherche/employe',      [SearchController::class, 'parEmploye']);
    Route::get('/recherche/numero',       [SearchController::class, 'parNumero']);
    Route::post('/recherche/transfert',   [SearchController::class, 'transfererNumero']);

    // Statistiques avancées
    Route::get('/statistiques/dashboard', [StatistiquesController::class, 'dashboard']);
    Route::get('/statistiques/marche/{marcheId}', [StatistiquesController::class, 'parMarche']);
    Route::get('/statistiques/filtres',   [StatistiquesController::class, 'filtresAvances']);
});
