import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ExtractIdPipe } from '../../pipes/extract-id-pipe';
import { Film } from '../../types'; // import Film เข้ามาเพื่อใช้อ้างอิง

// 1. สร้าง Interface ใหม่สำหรับข้อมูลที่ "Fetch มาแล้ว" (มีชื่อคน/ดาว แทน URL)
export interface FilmFetched extends Omit<Film, 'characters' | 'planets'> {
  characters: { name: string; url: string }[];
  planets: { name: string; url: string }[];
}

@Component({
  selector: 'app-film-view',
  standalone: true,
  // ตรวจสอบ imports ให้ครบตามนี้
  imports: [DatePipe, RouterLink, ExtractIdPipe],
  templateUrl: './film-view.html',
  styleUrl: './film-view.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FilmView {
  // 2. ใช้ FilmFetched แทน any ขีดแดงจะหายไปทันที!
  readonly data = input.required<FilmFetched>();
}
