<!DOCTYPE html>
<html lang="id">

<head>
    <meta charset="UTF-8">
    <title>Transaction Report</title>
    <style>
        * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
        }

        body {
            font-family: 'DejaVu Sans', Arial, sans-serif;
            font-size: 11px;
            color: #1a1a1a;
            padding: 20px;
        }

        .header {
            text-align: center;
            margin-bottom: 25px;
            border-bottom: 3px solid #2563eb;
            padding-bottom: 15px;
        }

        .header h1 {
            font-size: 22px;
            color: #1e40af;
            margin-bottom: 5px;
        }

        .header .subtitle {
            font-size: 12px;
            color: #64748b;
        }

        .meta {
            margin-bottom: 15px;
            display: flex;
            justify-content: space-between;
        }

        .meta-item {
            font-size: 11px;
            color: #475569;
            margin-bottom: 3px;
        }

        .meta-item strong {
            color: #1e293b;
        }

        table {
            width: 100%;
            border-collapse: collapse;
            margin-bottom: 20px;
        }

        thead th {
            background-color: #1e40af;
            color: #ffffff;
            padding: 8px 10px;
            text-align: left;
            font-size: 11px;
            font-weight: 600;
        }

        thead th.text-right {
            text-align: right;
        }

        tbody td {
            border-bottom: 1px solid #e2e8f0;
            padding: 7px 10px;
            font-size: 10.5px;
        }

        tbody tr:nth-child(even) {
            background-color: #f8fafc;
        }

        .type-debit {
            color: #16a34a;
            font-weight: 600;
        }

        .type-kredit {
            color: #dc2626;
            font-weight: 600;
        }

        .text-right {
            text-align: right;
        }

        .summary-table {
            width: 350px;
            margin-left: auto;
            margin-top: 10px;
        }

        .summary-table td {
            padding: 6px 10px;
            font-size: 11px;
        }

        .summary-table .label {
            font-weight: 600;
            color: #334155;
        }

        .summary-table .total-row {
            border-top: 2px solid #1e40af;
            font-weight: 700;
            font-size: 12px;
        }

        .footer {
            margin-top: 30px;
            text-align: center;
            font-size: 10px;
            color: #94a3b8;
            border-top: 1px solid #e2e8f0;
            padding-top: 10px;
        }
    </style>
</head>

<body>
    <div class="header">
        <h1>Laporan Transaksi Keuangan</h1>
        <div class="subtitle">Transaction Financial Report</div>
    </div>

    <div class="meta">
        <div>
            <div class="meta-item"><strong>Periode:</strong> {{ \Carbon\Carbon::parse($startDate)->format('d M Y') }} —
                {{ \Carbon\Carbon::parse($endDate)->format('d M Y') }}</div>
            @if(!empty($filters['type']))
                <div class="meta-item"><strong>Tipe:</strong> {{ strtoupper($filters['type']) }}</div>
            @endif
            @if(!empty($filters['status']))
                <div class="meta-item"><strong>Status:</strong> {{ $filters['status'] }}</div>
            @endif
            @if(!empty($filters['search']))
                <div class="meta-item"><strong>Pencarian:</strong> {{ $filters['search'] }}</div>
            @endif
        </div>
        <div>
            <div class="meta-item"><strong>Dicetak:</strong> {{ now()->format('d M Y H:i') }}</div>
            <div class="meta-item"><strong>Total Data:</strong> {{ $transactions->count() }} transaksi</div>
        </div>
    </div>

    <table>
        <thead>
            <tr>
                <th style="width: 30px;">No</th>
                <th style="width: 85px;">Tanggal</th>
                <th>Pengguna</th>
                <th>Deskripsi</th>
                <th>Kode Reservasi</th>
                <th style="width: 60px;">Tipe</th>
                <th class="text-right" style="width: 110px;">Jumlah (Rp)</th>
                <th style="width: 80px;">Status</th>
            </tr>
        </thead>
        <tbody>
            @forelse ($transactions as $i => $transaction)
                <tr>
                    <td>{{ $i + 1 }}</td>
                    <td>{{ \Carbon\Carbon::parse($transaction->date)->format('d/m/Y') }}</td>
                    <td>{{ $transaction->user->name ?? '-' }}</td>
                    <td>{{ $transaction->desc }}</td>
                    <td>{{ $transaction->reservation->reservation_code ?? '-' }}</td>
                    <td class="{{ $transaction->type === 'debit' ? 'type-debit' : 'type-kredit' }}">
                        {{ strtoupper($transaction->type) }}
                    </td>
                    <td class="text-right">{{ number_format($transaction->amount, 0, ',', '.') }}</td>
                    <td>{{ $transaction->status }}</td>
                </tr>
            @empty
                <tr>
                    <td colspan="8" style="text-align: center; padding: 20px; color: #94a3b8;">
                        Tidak ada transaksi ditemukan.
                    </td>
                </tr>
            @endforelse
        </tbody>
    </table>

    <table class="summary-table">
        <tr>
            <td class="label">Total Debit (Pemasukan)</td>
            <td class="text-right type-debit">Rp {{ number_format($summary['total_debit'], 0, ',', '.') }}</td>
        </tr>
        <tr>
            <td class="label">Total Kredit (Pengeluaran)</td>
            <td class="text-right type-kredit">Rp {{ number_format($summary['total_kredit'], 0, ',', '.') }}</td>
        </tr>
        <tr class="total-row">
            <td class="label">Saldo Bersih</td>
            <td class="text-right">Rp {{ number_format($summary['net_balance'], 0, ',', '.') }}</td>
        </tr>
    </table>

    <div class="footer">
        Dokumen ini dicetak secara otomatis oleh Sistem Reservasi Peminjaman Barang &bull;
        {{ now()->format('d M Y H:i:s') }}
    </div>
</body>

</html>