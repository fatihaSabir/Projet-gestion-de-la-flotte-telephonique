<?php
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void {
        Schema::create('structures', function (Blueprint $t) {
            $t->id();
            $t->string('nom');
            $t->enum('type', ['Hopital','Centre','Direction Generale']);
            $t->string('abreviation', 20);
            $t->timestamps();
        });
        Schema::create('divisions', function (Blueprint $t) {
            $t->id();
            $t->string('nom');
            $t->foreignId('structure_id')->constrained('structures')->onDelete('cascade');
            $t->timestamps();
        });
        Schema::create('services', function (Blueprint $t) {
            $t->id();
            $t->string('nom');
            $t->foreignId('division_id')->constrained('divisions')->onDelete('cascade');
            $t->timestamps();
        });
    }
    public function down(): void {
        Schema::dropIfExists('services');
        Schema::dropIfExists('divisions');
        Schema::dropIfExists('structures');
    }
};
