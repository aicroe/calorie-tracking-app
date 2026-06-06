import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'fullName',
})
export class FullNamePipe implements PipeTransform {
  transform({
    name,
    lastName,
  }: {
    name: string | null;
    lastName: string | null;
  }): string | null {
    const fullName = `${name ?? ''} ${lastName ?? ''}`.trim();

    if (fullName) {
      return fullName;
    }

    return null;
  }
}
