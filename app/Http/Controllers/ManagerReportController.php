<?php

namespace App\Http\Controllers;

use App\Models\Transaction;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Barryvdh\DomPDF\Facade\Pdf;
use OpenSpout\Writer\XLSX\Writer;
use OpenSpout\Common\Entity\Row;
use OpenSpout\Common\Entity\Cell;
use Illuminate\Support\Facades\Response;

class ManagerReportController extends Controller
{
    /**
     * Ensure the user has manager/admin/superadmin role.
     */
    private function authorizeManager()
    {
        $roleId = auth()->user()->role_id;
        if (!in_array($roleId, [3, 4, 5])) {
            abort(403, 'Unauthorized access.');
        }
    }

    /**
     * Build the base query with filters applied.
     */
    private function buildQuery(Request $request)
    {
        $query = Transaction::with(['user', 'reservation'])->latest('date');

        if ($request->filled('start_date') && $request->filled('end_date')) {
            $query->whereBetween('date', [$request->start_date, $request->end_date]);
        }

        if ($request->filled('type')) {
            $query->where('type', $request->type);
        }

        if ($request->filled('status')) {
            $query->where('status', $request->status);
        }

        if ($request->filled('search')) {
            $search = $request->search;
            $query->where(function ($q) use ($search) {
                $q->whereHas('user', function ($userQ) use ($search) {
                    $userQ->where('name', 'like', '%' . $search . '%');
                })
                    ->orWhere('desc', 'like', '%' . $search . '%');
            });
        }

        return $query;
    }

    /**
     * Display the transaction report page.
     */
    public function index(Request $request)
    {
        $this->authorizeManager();

        $transactions = null;
        $summary = null;

        // Only load data when dates are provided
        if ($request->filled('start_date') && $request->filled('end_date')) {
            $query = $this->buildQuery($request);

            $allFiltered = (clone $query)->get();
            $summary = [
                'total_debit' => $allFiltered->where('type', 'debit')->sum('amount'),
                'total_kredit' => $allFiltered->where('type', 'kredit')->sum('amount'),
                'net_balance' => $allFiltered->where('type', 'debit')->sum('amount') - $allFiltered->where('type', 'kredit')->sum('amount'),
                'total_transactions' => $allFiltered->count(),
            ];

            $transactions = $query->paginate(15)->withQueryString();
        }

        // Get unique statuses for filter dropdown
        $statuses = Transaction::select('status')->distinct()->pluck('status');

        return Inertia::render('manager/transaction-report/index', [
            'transactions' => $transactions,
            'summary' => $summary,
            'statuses' => $statuses,
            'filters' => $request->only(['start_date', 'end_date', 'type', 'status', 'search']),
        ]);
    }

    /**
     * Export transactions to PDF.
     */
    public function exportPdf(Request $request)
    {
        $this->authorizeManager();

        $request->validate([
            'start_date' => 'required|date',
            'end_date' => 'required|date|after_or_equal:start_date',
        ]);

        $transactions = $this->buildQuery($request)->get();

        $summary = [
            'total_debit' => $transactions->where('type', 'debit')->sum('amount'),
            'total_kredit' => $transactions->where('type', 'kredit')->sum('amount'),
            'net_balance' => $transactions->where('type', 'debit')->sum('amount') - $transactions->where('type', 'kredit')->sum('amount'),
        ];

        $pdf = Pdf::loadView('reports.transaction-report', [
            'transactions' => $transactions,
            'summary' => $summary,
            'startDate' => $request->start_date,
            'endDate' => $request->end_date,
            'filters' => $request->only(['type', 'status', 'search']),
        ])->setPaper('a4', 'landscape');

        $filename = 'transaction_report_' . $request->start_date . '_to_' . $request->end_date . '.pdf';

        return $pdf->download($filename);
    }

    /**
     * Export transactions to Excel (XLSX).
     */
    public function exportExcel(Request $request)
    {
        $this->authorizeManager();

        $request->validate([
            'start_date' => 'required|date',
            'end_date' => 'required|date|after_or_equal:start_date',
        ]);

        $transactions = $this->buildQuery($request)->get();

        $filename = 'transaction_report_' . $request->start_date . '_to_' . $request->end_date . '.xlsx';
        $tempPath = storage_path('app/' . $filename);

        $writer = new Writer();
        $writer->openToFile($tempPath);

        // Title row
        $writer->addRow(Row::fromValues([
            'Transaction Report: ' . $request->start_date . ' to ' . $request->end_date
        ]));
        $writer->addRow(Row::fromValues([])); // empty row

        // Header row
        $writer->addRow(Row::fromValues([
            'No',
            'Date',
            'User',
            'Description',
            'Reservation Code',
            'Type',
            'Amount (Rp)',
            'Status'
        ]));

        // Data rows
        $no = 1;
        $totalDebit = 0;
        $totalKredit = 0;

        foreach ($transactions as $transaction) {
            $writer->addRow(Row::fromValues([
                $no++,
                $transaction->date,
                $transaction->user->name ?? '-',
                $transaction->desc,
                $transaction->reservation->reservation_code ?? '-',
                strtoupper($transaction->type),
                number_format($transaction->amount, 0, ',', '.'),
                $transaction->status,
            ]));

            if ($transaction->type === 'debit') {
                $totalDebit += $transaction->amount;
            } else {
                $totalKredit += $transaction->amount;
            }
        }

        // Summary rows
        $writer->addRow(Row::fromValues([])); // empty row
        $writer->addRow(Row::fromValues(['', '', '', '', '', 'Total Debit', number_format($totalDebit, 0, ',', '.'), '']));
        $writer->addRow(Row::fromValues(['', '', '', '', '', 'Total Kredit', number_format($totalKredit, 0, ',', '.'), '']));
        $writer->addRow(Row::fromValues(['', '', '', '', '', 'Net Balance', number_format($totalDebit - $totalKredit, 0, ',', '.'), '']));

        $writer->close();

        return Response::download($tempPath, $filename, [
            'Content-Type' => 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        ])->deleteFileAfterSend(true);
    }
}
