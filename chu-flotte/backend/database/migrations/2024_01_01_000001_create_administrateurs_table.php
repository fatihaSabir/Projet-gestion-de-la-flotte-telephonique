<?php
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void {
        Schema::create('administrateurs', function (Blueprint $t) {
            $t->id();
            $t->string('nom');
            $t->string('prenom');
            $t->string('identifiant')->unique();
            $t->string('mot_de_passe');
            $t->boolean('actif')->default(true);
            $t->timestamps();
        });
    }
    public function down(): void { Schema::dropIfExists('administrateurs'); }
};
