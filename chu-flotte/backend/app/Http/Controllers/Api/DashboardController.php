<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Telephone;
use App\Models\LigneTelephone;
use App\Models\Affectation;
use App\Models\Stock;
use App\Models\Alerte;
use App\Models\Structure;
use App\Models\Marche;
use Illuminate\Support\Facades\DB;

class DashboardController extends Controller
{
    public function index()
    {
        $totalLignes      = LigneTelephone::count();
        $lignesAffectees  = LigneTelephone::where('statut', 'Affectee')->count();
        $lignesDisponibles = LigneTelephone::where('statut', 'Disponible')->count();
        $totalTelephones  = Telephone::count();
        $telephonesDispo  = Telephone::where('statut', 'Disponible')->count();
        $totalStock       = Stock::sum('quantite');
        $alertesNonLues   = Alerte::where('est_lue', false)->count();

        $parStructure = DB::table('lignes_telephone')
            ->join('affectations', 'lignes_telephone.id', '=', 'affectations.ligne_telephone_id')
            ->join('services', 'affectations.service_id', '=', 'services.id')
            ->join('divisions', 'services.division_id', '=', 'divisions.id')
            ->join('structures', 'divisions.structure_id', '=', 'structures.id')
            ->where('affectations.statut', 'Active')
            ->select('structures.nom', DB::raw('count(*) as total'))
            ->groupBy('structures.nom')
            ->get();

        $parType = Telephone::select('type', DB::raw('count(*) as total'))
            ->groupBy('type')
            ->get();

        $parForfait = LigneTelephone::select('forfait', DB::raw('count(*) as total'))
            ->groupBy('forfait')
            ->get();

        $parMarche = DB::table('marches')
            ->leftJoin('telephones', 'marches.id', '=', 'telephones.marche_id')
            ->select('marches.numero', 'marches.annee', DB::raw('count(telephones.id) as total'))
            ->groupBy('marches.id', 'marches.numero', 'marches.annee')
            ->orderBy('marches.annee', 'desc')
            ->limit(5)
            ->get();

        $affectationsRecentes = Affectation::with(['ligneTelephone', 'service.division.structure'])
            ->orderBy('created_at', 'desc')
            ->limit(5)
            ->get()
            ->map(function ($a) {
                return [
                    'id' => $a->id,
                    'numero' => $a->ligneTelephone->numero ?? '-',
                    'beneficiaire' => $a->nom_beneficiaire,
                    'service' => $a->service->nom ?? '-',
                    'structure' => $a->service->division->structure->nom ?? '-',
                    'date_debut' => $a->date_debut,
                    'statut' => $a->statut,
                ];
            });

        return response()->json([
            'indicateurs' => [
                'total_lignes'         => $totalLignes,
                'lignes_affectees'     => $lignesAffectees,
                'lignes_disponibles'   => $lignesDisponibles,
                'total_telephones'     => $totalTelephones,
                'telephones_disponibles' => $telephonesDispo,
                'stock_disponible'     => $totalStock,
                'alertes_non_lues'     => $alertesNonLues,
            ],
            'par_structure' => $parStructure,
            'par_type'      => $parType,
            'par_forfait'   => $parForfait,
            'par_marche'    => $parMarche,
            'affectations_recentes' => $affectationsRecentes,
        ]);
    }

    public function stats()
    {
        $parMois = DB::table('affectations')
            ->select(DB::raw('YEAR(created_at) as annee'), DB::raw('MONTH(created_at) as mois'), DB::raw('count(*) as total'))
            ->groupBy('annee', 'mois')
            ->orderBy('annee', 'desc')
            ->orderBy('mois', 'desc')
            ->limit(12)
            ->get();

        return response()->json(['par_mois' => $parMois]);
    }
}
