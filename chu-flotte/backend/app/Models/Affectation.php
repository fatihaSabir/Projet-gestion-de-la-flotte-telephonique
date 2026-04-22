<?php
namespace App\Models;
use Illuminate\Database\Eloquent\Model;

class Affectation extends Model {
    protected $fillable = ['ligne_telephone_id','telephone_id','service_id','nom_beneficiaire','fonction','date_debut','date_fin','statut','auteur_modif'];
    protected $casts    = ['date_debut'=>'date','date_fin'=>'date'];

    public function ligneTelephone() { return $this->belongsTo(LigneTelephone::class, 'ligne_telephone_id'); }
    public function telephone()      { return $this->belongsTo(Telephone::class); }
    public function service()        { return $this->belongsTo(Service::class); }
}
