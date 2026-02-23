import { Location } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject, input } from '@angular/core';
import { FilmView } from '../../components/film-view/film-view';
// 1. ต้อง import ตัวนี้เท่านั้น (ห้ามใช้ filmResource)
import { filmFetchedResource } from '../../helpers/resources';

@Component({
  selector: 'app-film-view-page',
  standalone: true,
  imports: [FilmView],
  templateUrl: './film-view-page.html',
  styleUrl: './film-view-page.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FilmViewPage {
  readonly id = input.required<string>();

  // 2. เรียกใช้ฟังก์ชันนี้ ข้อมูลที่ส่งไปจะมี "ชื่อ" ติดไปด้วย
  protected readonly resource = filmFetchedResource(() => this.id()).asReadonly();

  private readonly location = inject(Location);

  protected goBack(): void {
    this.location.back();
  }
}
