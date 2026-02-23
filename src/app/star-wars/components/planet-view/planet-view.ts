import { DatePipe } from '@angular/common'; // สำหรับใช้ | date
import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { RouterLink } from '@angular/router'; // สำหรับใช้ [routerLink]
import { PlanetFetched } from '../../helpers/resources';

@Component({
  selector: 'app-planet-view',
  standalone: true,
  // รวมเครื่องมือที่ต้องใช้ในหน้า HTML
  imports: [RouterLink, DatePipe],
  templateUrl: './planet-view.html',
  styleUrl: './planet-view.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PlanetView {
  readonly data = input.required<PlanetFetched>();

  // 2. เพิ่มฟังก์ชันนี้เข้าไปแทน
  extractId(url: string): string {
    if (!url) return '';
    const parts = url.split('/').filter(Boolean);
    return parts[parts.length - 1]; // ดึงตัวเลขตัวสุดท้ายจาก URL
  }
}
