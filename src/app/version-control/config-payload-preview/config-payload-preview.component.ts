import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { VERSION_CONTROL_UI_TEXT } from '@util/version-control.constants';

@Component({
    imports: [MatIconModule, MatButtonModule, MatDialogModule],
    templateUrl: './config-payload-preview.component.html',
    styleUrl: './config-payload-preview.component.scss',
    changeDetection: ChangeDetectionStrategy.OnPush
})
export class ConfigPayloadPreviewComponent {
  private data = inject(MAT_DIALOG_DATA) as { modalData: Record<string, any> };
  private dialogRef = inject(MatDialogRef<ConfigPayloadPreviewComponent>);
  vcText = VERSION_CONTROL_UI_TEXT;

  modalData = signal(this.data.modalData);

  hasPayloadData = computed(() => !!this.modalData()['payload']);

  isJsonPayload = computed(() => {
    const payload = this.modalData()['payload'];
    return this.canParseJson(payload);
  });

  displayPayload = computed(() => {
    const payload = this.modalData()['payload'];
    if (this.isJsonPayload()) {
      const parsedPayload = JSON.parse(payload);
      return JSON.stringify(parsedPayload, null, 2);
    }
    return payload;
  });

  onClose() {
    this.dialogRef.close();
  }

  canParseJson(value: unknown): boolean {
    if (typeof value !== 'string') return false;
    try {
      JSON.parse(value);
      return true;
    } catch {
      return false;
    }
  }
}
