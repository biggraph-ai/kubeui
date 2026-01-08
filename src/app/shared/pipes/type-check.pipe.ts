import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
    name: 'typeCheck',
    standalone: true
})
export class TypeCheckPipe implements PipeTransform {

  transform(value: any): string {
    if (Array.isArray(value)) {
      return 'array';
    } else if (typeof value === 'number') {
      return 'number';
    } else {
      return 'string';
    }
  }
}
