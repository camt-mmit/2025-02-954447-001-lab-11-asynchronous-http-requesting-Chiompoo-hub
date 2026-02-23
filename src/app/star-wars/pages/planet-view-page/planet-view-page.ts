import { Location } from '@angular/common'; // สำหรับกดย้อนกลับ
import { ChangeDetectionStrategy, Component, inject, input } from '@angular/core';
import { PlanetView } from '../../components/planet-view/planet-view'; // นำเข้า Component แสดงผล
import { planetFetchedResource } from '../../helpers/resources'; // นำเข้าตัวดึงข้อมูล

@Component({
  selector: 'app-planet-view-page',
  standalone: true,
  imports: [PlanetView],
  templateUrl: './planet-view-page.html',
  styleUrl: './planet-view-page.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PlanetViewPage {
  readonly id = input.required<string>();

  protected readonly resource = planetFetchedResource(() => this.id()).asReadonly();

  private readonly location = inject(Location);

  // *** จุดสำคัญ: ต้องประกาศฟังก์ชันนี้เพื่อให้บรรทัด 13 ใน HTML ไม่แดง ***
  protected goBack(): void {
    this.location.back();
  }
}
