import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  signal,
} from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';

type TxType = 'income' | 'expense';

interface Transaction {
  id: number;
  amount: number;
  description: string;
  date: string;
  type: TxType;
}

@Component({
  selector: 'app-transaction',
  standalone: true,
  imports: [ReactiveFormsModule, DecimalPipe],
  templateUrl: './transaction.component.html',
  styleUrl: './transaction.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TransactionComponent {
  private fb = inject(FormBuilder);

  readonly filter = signal<'all' | TxType>('all');
  readonly transactions = signal<Transaction[]>([]);

  readonly transactionForm = this.fb.nonNullable.group({
    amount: [0, [Validators.required, Validators.min(0.01)]],
    description: ['', [Validators.required, Validators.minLength(2)]],
    date: ['', Validators.required],
    type: ['income' as TxType, Validators.required],
  });

  readonly incomes = computed(() =>
    this.transactions()
      .filter((t) => t.type === 'income')
      .reduce((sum, t) => sum + t.amount, 0),
  );

  readonly expenses = computed(() =>
    this.transactions()
      .filter((t) => t.type === 'expense')
      .reduce((sum, t) => sum + t.amount, 0),
  );

  readonly balance = computed(() => this.incomes() - this.expenses());

  readonly filteredTransactions = computed(() => {
    const f = this.filter();
    const list = this.transactions();
    return f === 'all' ? list : list.filter((t) => t.type === f);
  });

  setFilter(value: 'all' | TxType) {
    this.filter.set(value);
  }

  onSubmit() {
    if (this.transactionForm.invalid) return;

    const value = this.transactionForm.getRawValue();
    const newTx: Transaction = {
      id: Date.now(),
      amount: value.amount,
      description: value.description.trim(),
      date: value.date,
      type: value.type,
    };

    this.transactions.update((prev) => [newTx, ...prev]);
    this.transactionForm.reset({
      amount: 0,
      description: '',
      date: '',
      type: 'income',
    });
  }

  removeTransaction(id: number) {
    this.transactions.update((prev) => prev.filter((t) => t.id !== id));
  }
}
