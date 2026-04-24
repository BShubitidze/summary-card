import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TransactionComponent } from './transaction/transaction.component';

@Component({
  selector: 'app-root',
  imports: [CommonModule, FormsModule, TransactionComponent],
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss',
})
export class AppComponent {}
