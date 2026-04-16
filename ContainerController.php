<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;

class ContainerController extends Controller
{
    private static $containers = [
        [
            'container_id' => 'JK12345',
            'waste_type' => 'Chemical',
            'weight_kg' => 850,
            'status' => 'Active',
            'tracking_logs' => [
                ['location' => 'Gudang A', 'timestamp' => '2026-04-16 08:00', 'description' => 'Masuk Karantina']
            ]
        ],
        [
            'container_id' => 'SB54321',
            'waste_type' => 'Medical',
            'weight_kg' => 1200,
            'status' => 'Archived',
            'tracking_logs' => []
        ]
    ];

    public function index()
    {
        return response()->json(self::$containers);
    }

    public function store(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'container_id' => [
                'required',
                'regex:/^[A-Z]{2}\d{5}$/', 
            ],
            'waste_type' => 'required',
            'weight_kg' => 'required|numeric|min:10|max:5000', 
        ]);

        $validator->sometimes('weight_kg', 'max:1000', function ($input) {
            return $input->waste_type === 'Chemical';
        });

        if ($validator->fails()) {
            return response()->json([
                'status' => 'Error',
                'message' => 'Validasi Gagal',
                'errors' => $validator->errors()
            ], 422); // 
        }

        // Simulasi simpan data
        return response()->json([
            'message' => 'Kontainer berhasil didaftarkan'
        ], 201); // 
    }

    public function search(Request $request)
    {
        $type = $request->query('type');
        $minWeight = $request->query('min_weight');

        $results = collect(self::$containers)->filter(function ($item) use ($type, $minWeight) {
            $matchType = $type ? $item['waste_type'] == $type : true;
            $matchWeight = $minWeight ? $item['weight_kg'] >= $minWeight : true;
            return $matchType && $matchWeight;
        });

        return response()->json($results->values());
    }

    public function logs($id)
    {
        $container = collect(self::$containers)->firstWhere('container_id', $id);

        if (!$container) {
            return response()->json(['message' => 'Data tidak ditemukan'], 404); // 
        }

        return response()->json($container['tracking_logs']);
    }
}