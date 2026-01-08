import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
    name: 'frequencyPipe',
    standalone: true
})
export class FrequencyPipe implements PipeTransform {

  transform(value: string, ...args: any[]): string {
    switch (value) {
      case 'M':
        return 'Monthly';
      case 'D':
        return 'Daily';
      case 'W':
        return 'Weekly';
      case 'Y':
        return 'Yearly';
      default:
        return value;
    }
  }
}
