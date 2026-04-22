<?php
namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;
use App\Models\Administrateur;
use App\Models\Structure;
use App\Models\Division;
use App\Models\Service;
use App\Models\LigneTelephone;
use App\Models\Telephone;
use App\Models\Marche;
use App\Models\BonCommande;
use App\Models\Affectation;
use App\Models\Stock;
use App\Models\Alerte;

class DatabaseSeeder extends Seeder {
    public function run(): void {

        // ── Admin ──
        Administrateur::create([
            'nom'         => 'Admin',
            'prenom'      => 'CHU',
            'identifiant' => 'admin',
            'mot_de_passe'=> Hash::make('admin123'),
            'actif'       => true,
        ]);

        // ── Structures CHU Mohammed VI ──
        $structures = [
            ['nom'=>'Direction Générale',                   'type'=>'Direction Generale', 'abreviation'=>'DG'],
            ['nom'=>'Hôpital Ar-Razi',                      'type'=>'Hopital',            'abreviation'=>'HAR'],
            ['nom'=>"Hôpital d'Oncologie et Hématologie",   'type'=>'Hopital',            'abreviation'=>'HOH'],
            ['nom'=>'Hôpital Ibn Nafis',                    'type'=>'Hopital',            'abreviation'=>'HIN'],
            ['nom'=>'Hôpital Ibn Tofail',                   'type'=>'Hopital',            'abreviation'=>'HIT'],
            ['nom'=>'Hôpital Mère et Enfant',               'type'=>'Hopital',            'abreviation'=>'HME'],
            ['nom'=>'Centre de Médecine Régénérative',       'type'=>'Centre',             'abreviation'=>'CMR'],
            ['nom'=>'Centre de Recherche Clinique',          'type'=>'Centre',             'abreviation'=>'CRC'],
        ];
        foreach ($structures as $s) Structure::create($s);

        $dg = Structure::where('abreviation','DG')->first();

        // ── Divisions DG ──
        $dsi = Division::create(['nom'=>'DSI',  'structure_id'=>$dg->id]);
        $daf = Division::create(['nom'=>'DAF',  'structure_id'=>$dg->id]);
        $drh = Division::create(['nom'=>'DRH',  'structure_id'=>$dg->id]);

        // ── Services DSI ──
        $smpsi = Service::create(['nom'=>'SMPSI', 'division_id'=>$dsi->id]);
        $seasi = Service::create(['nom'=>'SEASI', 'division_id'=>$dsi->id]);

        // ── Services DAF ──
        $sc = Service::create(['nom'=>'SC',       'division_id'=>$daf->id]);
        $sb = Service::create(['nom'=>'SB',       'division_id'=>$daf->id]);

        // ── Services DRH ──
        $srh = Service::create(['nom'=>'SRH',     'division_id'=>$drh->id]);

        // ── Marchés ──
        $m1 = Marche::create(['numero'=>'117','annee'=>2024,'description'=>'Marché téléphones intelligents 2024']);
        $m2 = Marche::create(['numero'=>'45', 'annee'=>2025,'description'=>'Marché téléphones 2025']);

        // ── Bons de commande ──
        $bc1 = BonCommande::create(['numero'=>'17', 'annee'=>2026,'marche_id'=>$m1->id,'numero_prestation'=>'PREST-001']);
        $bc2 = BonCommande::create(['numero'=>'22', 'annee'=>2026,'marche_id'=>$m2->id,'numero_prestation'=>'PREST-002']);

        // ── Téléphones ──
        $phones = [
            ['numero'=>'0612132001','imei'=>'352099001','marque'=>'Samsung','modele'=>'Galaxy A14','type'=>'Smart','statut'=>'Affecte','marche_id'=>$m1->id,'bon_commande_id'=>$bc1->id,'numero_prestation'=>'PREST-001'],
            ['numero'=>'0612132002','imei'=>'352099002','marque'=>'Nokia','modele'=>'105','type'=>'Simple','statut'=>'Affecte','marche_id'=>$m1->id,'bon_commande_id'=>$bc1->id,'numero_prestation'=>'PREST-001'],
            ['numero'=>'0612132003','imei'=>'352099003','marque'=>'Samsung','modele'=>'Galaxy A25','type'=>'Smart','statut'=>'Disponible','marche_id'=>$m1->id,'bon_commande_id'=>$bc1->id,'numero_prestation'=>'PREST-001'],
            ['numero'=>'0612132004','imei'=>'352099004','marque'=>'Huawei','modele'=>'Nova 11','type'=>'Smart','statut'=>'Affecte','marche_id'=>$m2->id,'bon_commande_id'=>$bc2->id,'numero_prestation'=>'PREST-002'],
            ['numero'=>'0612132005','imei'=>'352099005','marque'=>'Nokia','modele'=>'3310','type'=>'Simple','statut'=>'Disponible','marche_id'=>$m2->id,'bon_commande_id'=>$bc2->id,'numero_prestation'=>'PREST-002'],
        ];
        foreach ($phones as $p) Telephone::create($p);

        $tel1 = Telephone::where('numero','0612132001')->first();
        $tel2 = Telephone::where('numero','0612132002')->first();
        $tel4 = Telephone::where('numero','0612132004')->first();

        // ── Lignes téléphoniques ──
        $lignes = [
            ['numero'=>'0612132001','forfait'=>'F1','type_tel'=>'Smart','nature_forfait'=>'30h+30Go','statut'=>'Affectee'],
            ['numero'=>'0661450002','forfait'=>'F2','type_tel'=>'Simple','nature_forfait'=>'15h','statut'=>'Affectee'],
            ['numero'=>'0661460003','forfait'=>'F1','type_tel'=>'Smart','nature_forfait'=>'30h+30Go','statut'=>'Disponible'],
            ['numero'=>'0661470004','forfait'=>'F3','type_tel'=>'Smart','nature_forfait'=>'20h+20Go','statut'=>'Affectee'],
            ['numero'=>'0661480005','forfait'=>'F2','type_tel'=>'Simple','nature_forfait'=>'15h','statut'=>'Disponible'],
        ];
        foreach ($lignes as $l) LigneTelephone::create($l);

        $l1 = LigneTelephone::where('numero','0612132001')->first();
        $l2 = LigneTelephone::where('numero','0661450002')->first();
        $l4 = LigneTelephone::where('numero','0661470004')->first();

        // ── Affectations ──
        Affectation::create(['ligne_telephone_id'=>$l1->id,'telephone_id'=>$tel1->id,'service_id'=>$smpsi->id,'nom_beneficiaire'=>'Mohammed Alami','fonction'=>'Chef de service','date_debut'=>'2024-03-01','statut'=>'Active','auteur_modif'=>'Admin CHU']);
        Affectation::create(['ligne_telephone_id'=>$l2->id,'telephone_id'=>$tel2->id,'service_id'=>$smpsi->id,'nom_beneficiaire'=>'Équipe Informatique','fonction'=>'Flotte service','date_debut'=>'2024-03-01','statut'=>'Active','auteur_modif'=>'Admin CHU']);
        Affectation::create(['ligne_telephone_id'=>$l4->id,'telephone_id'=>$tel4->id,'service_id'=>$seasi->id,'nom_beneficiaire'=>'Fatima Zahra Benali','fonction'=>'Membre','date_debut'=>'2024-06-15','statut'=>'Active','auteur_modif'=>'Admin CHU']);

        // Historique
        Affectation::create(['ligne_telephone_id'=>$l1->id,'telephone_id'=>$tel1->id,'service_id'=>$sc->id,'nom_beneficiaire'=>'Hamza Rachidi','fonction'=>'Technicien','date_debut'=>'2023-01-10','date_fin'=>'2024-02-28','statut'=>'Cloturee','auteur_modif'=>'Admin CHU']);

        // ── Stock ──
        Stock::create(['telephone_id'=>$tel1->id,'quantite'=>1,'type'=>'Entree','motif'=>'Réception marché 117/2024']);
        Stock::create(['telephone_id'=>$tel1->id,'quantite'=>1,'type'=>'Sortie','motif'=>'Affectation Mohammed Alami']);

        // ── Alertes ──
        Alerte::create(['type'=>'Ligne non affectée','message'=>'La ligne 0661460003 est disponible depuis plus de 30 jours.','niveau'=>'Warning','est_lue'=>false]);
        Alerte::create(['type'=>'Stock faible','message'=>'Stock de téléphones disponibles inférieur à 5 unités.','niveau'=>'Danger','est_lue'=>false]);
        Alerte::create(['type'=>'Info système','message'=>'Base de données initialisée avec les données du CHU Mohammed VI.','niveau'=>'Info','est_lue'=>false]);
    }
}
