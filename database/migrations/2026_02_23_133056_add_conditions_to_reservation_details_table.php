<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::table('reservation_details', function (Blueprint $table) {
            $table->text('initial_condition')->nullable()->after('end_date');
            $table->text('return_condition')->nullable()->after('initial_condition');
            $table->decimal('fine_amount', 15, 2)->default(0)->after('return_condition');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('reservation_details', function (Blueprint $table) {
            $table->dropColumn(['initial_condition', 'return_condition', 'fine_amount']);
        });
    }
};
