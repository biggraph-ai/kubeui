import { Pipe, PipeTransform } from '@angular/core';
import { MODULE_MAP } from '@util/app.constants';

@Pipe({
  name: 'moduleName',
  standalone: true
})
export class ModuleNamePipe implements PipeTransform {
  private readonly moduleMap = MODULE_MAP;

  transform(value: string, ...skipKeys: string[]): string {
    if (!value || skipKeys.includes(value)) {
      return value;
    }

    return this.moduleMap.get(value.toUpperCase()) ?? value;
  }
}
