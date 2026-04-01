import { Transaction } from '../store/usePosStore';

export class PrinterService {
  /**
   * Simulates connecting to a Bluetooth Thermal Printer.
   * In a real web app, this would use navigator.bluetooth.requestDevice()
   */
  static async connect(): Promise<boolean> {
    return new Promise((resolve) => {
      console.log('Connecting to Bluetooth Thermal Printer...');
      setTimeout(() => {
        console.log('Connected successfully.');
        resolve(true);
      }, 800);
    });
  }

  /**
   * Triggers the print command.
   * For the web environment, we use window.print() which will pick up
   * the @media print CSS rules to format the receipt properly.
   */
  static async printReceipt(transaction: Transaction): Promise<void> {
    try {
      await this.connect();
      console.log(`Printing receipt for transaction ${transaction.id}...`);
      
      // Small delay to allow the DOM to render the receipt if it was just mounted
      setTimeout(() => {
        window.print();
      }, 300);
      
    } catch (error) {
      console.error('Failed to print receipt:', error);
      throw new Error('Printer connection failed');
    }
  }
}
