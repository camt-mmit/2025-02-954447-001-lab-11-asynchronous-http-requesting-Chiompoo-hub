import { DecimalPipe } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  input,
  linkedSignal,
} from '@angular/core';
import { FormField, disabled, form, submit } from '@angular/forms/signals';
import { Router, RouterLink } from '@angular/router';
import { FilmsList } from '../../components/films-list/films-list'; // Import คอมโพเนนต์ลูก
import { filmsListResource, purnEmptyProperties } from '../../helpers';

@Component({
  selector: 'app-films-list-page',
  standalone: true,
  // ต้องใส่รายการเหล่านี้ใน imports เพื่อให้ HTML รู้จักคอมโพเนนต์และ Pipe ต่างๆ
  imports: [FilmsList, FormField, RouterLink, DecimalPipe],
  templateUrl: './films-list-page.html',
  styleUrl: './films-list-page.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FilmsListPage {
  readonly search = input<string>();
  readonly page = input<string>();

  private readonly router = inject(Router);

  protected readonly params = computed(() => ({
    search: this.search() ?? '',
    page: this.page() ?? '',
  }));

  // นิยาม resource เพื่อแก้ขีดแดงที่ resource.hasValue()
  protected readonly resource = filmsListResource(() =>
    purnEmptyProperties(this.params()),
  ).asReadonly();

  // นิยามตัวแปรสำหรับ Pagination
  protected readonly currentPage = computed(() => +(this.params().page || '1'));

  protected readonly previousPage = computed(() =>
    this.resource.hasValue() && this.resource.value().previous
      ? new URL(this.resource.value().previous!).searchParams.get('page')
      : null,
  );

  protected readonly nextPage = computed(() =>
    this.resource.hasValue() && this.resource.value().next
      ? new URL(this.resource.value().next!).searchParams.get('page')
      : null,
  );

  // นิยาม form เพื่อแก้ขีดแดงที่ form.disabled() และ form.search
  protected readonly form = form(
    linkedSignal(() => ({ search: this.params().search })),
    (path) => {
      disabled(path, () => this.resource.isLoading());
    },
  );

  protected onSearch(): void {
    submit(
      this.form,
      async (form) =>
        void this.router.navigate([], {
          queryParams: purnEmptyProperties(form().value()),
          replaceUrl: true,
        }),
    );
  }

  protected clearSearch(): void {
    this.form.search().value.set('');
    this.onSearch();
  }
}
