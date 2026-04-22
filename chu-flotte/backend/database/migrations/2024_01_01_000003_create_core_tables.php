<?php
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void {

        Schema::create('marches', function (Blueprint $t) {
            $t->id();
            $t->string('numero', 50);
            $t->integer('annee');
            $t->text('description')->nullable();
            $t->timestamps();
        });

        Schema::create('bons_commande', function (Blueprint $t) {
            $t->id();
            $t->string('numero', 50);
            $t->integer('annee');
            $t->string('numero_prestation', 100)->nullable();
            $t->foreignId('marche_id')->nullable()->constrained('marches')->onDelete('set null');
            $t->timestamps();
        });

        Schema::create('telephones', function (Blueprint $t) {
            $t->id();
            $t->string('numero', 30)->unique();
            $t->string('imei', 20)->nullable()->unique();
            $t->string('numero_serie', 50)->nullable();
            $t->string('marque', 100);
            $t->string('modele', 100);
            $t->enum('type', ['Smart','Simple','Basique']);
            $t->enum('statut', ['Disponible','Affecte','Stock','Reforme'])->default('Disponible');
            $t->string('numero_prestation', 100)->nullable();
            $t->foreignId('marche_id')->nullable()->constrained('marches')->onDelete('set null');
            $t->foreignId('bon_commande_id')->nullable()->constrained('bons_commande')->onDelete('set null');
            $t->timestamps();
        });

        Schema::create('lignes_telephone', function (Blueprint $t) {
            $t->id();
            $t->string('numero', 30)->unique();
            $t->string('forfait', 50);
            $t->enum('type_tel', ['Smart','Simple']);
            $t->string('nature_forfait', 100);
            $t->enum('statut', ['Disponible','Affectee'])->default('Disponible');
            $t->timestamps();
        });

        Schema::create('affectations', function (Blueprint $t) {
            $t->id();
            $t->foreignId('ligne_telephone_id')->constrained('lignes_telephone')->onDelete('cascade');
            $t->foreignId('telephone_id')->nullable()->constrained('telephones')->onDelete('set null');
            $t->foreignId('service_id')->constrained('services')->onDelete('cascade');
            $t->string('nom_beneficiaire', 200);
            $t->string('fonction', 200)->nullable();
            $t->date('date_debut');
            $t->date('date_fin')->nullable();
            $t->enum('statut', ['Active','Cloturee'])->default('Active');
            $t->string('auteur_modif', 200)->nullable();
            $t->timestamps();
        });

        Schema::create('stock', function (Blueprint $t) {
            $t->id();
            $t->foreignId('telephone_id')->constrained('telephones')->onDelete('cascade');
            $t->integer('quantite')->default(1);
            $t->enum('type', ['Entree','Sortie']);
            $t->string('motif', 300)->nullable();
            $t->timestamps();
        });

        Schema::create('alertes', function (Blueprint $t) {
            $t->id();
            $t->string('type', 100);
            $t->text('message');
            $t->enum('niveau', ['Info','Warning','Danger'])->default('Info');
            $t->boolean('est_lue')->default(false);
            $t->timestamps();
        });

        Schema::create('pieces_jointes', function (Blueprint $t) {
            $t->id();
            $t->foreignId('telephone_id')->constrained('telephones')->onDelete('cascade');
            $t->string('nom_fichier', 255);
            $t->string('chemin', 500);
            $t->string('type_fichier', 100)->nullable();
            $t->string('description', 255)->nullable();
            $t->timestamps();
        });
    }

    public function down(): void {
        Schema::dropIfExists('pieces_jointes');
        Schema::dropIfExists('alertes');
        Schema::dropIfExists('stock');
        Schema::dropIfExists('affectations');
        Schema::dropIfExists('lignes_telephone');
        Schema::dropIfExists('telephones');
        Schema::dropIfExists('bons_commande');
        Schema::dropIfExists('marches');
    }
};
