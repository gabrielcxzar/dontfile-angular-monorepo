import { CommonModule, isPlatformBrowser } from '@angular/common';
import { HttpClient, HttpEventType } from '@angular/common/http';
import { Component, DestroyRef, HostListener, inject, Inject, OnDestroy, OnInit, PLATFORM_ID } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { SeoService } from '../core/seo/seo.service';
import { RoomAuthService } from '../services/room-auth.service';
import { SiteFooterComponent } from '../shared/site-footer/site-footer.component';

export interface FileInfo {
  name: string;
  size: number;
  uploadDate: string;
}

export type FileCategory = 'pdf' | 'image' | 'video' | 'audio' | 'archive' | 'code' | 'doc' | 'sheet' | 'file';

@Component({
  selector: 'app-room',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, SiteFooterComponent],
  templateUrl: './room.component.html',
  styleUrl: './room.component.css'
})
export class RoomComponent implements OnInit, OnDestroy {
  public roomName = '';
  public files: FileInfo[] = [];
  public isLoading = true;
  public uploadProgress = 0;
  public isUploading = false;
  public isUploadIndeterminate = false;
  public isDragging = false;

  // Estado de sala privada
  public isPrivateRoom = false;
  public isRoomLocked = false;
  public unlockPassword = '';
  public unlockError = '';
  public isUnlocking = false;

  // Modal de definir senha ("Tornar privada")
  public isLockModalVisible = false;
  public lockPassword = '';
  public lockPasswordConfirm = '';
  public lockError = '';
  public isLocking = false;

  private readonly destroyRef = inject(DestroyRef);
  private refreshInterval?: ReturnType<typeof setInterval>;
  private pendingUploads = 0;

  @HostListener('document:keydown.escape')
  onEscapeKey(): void {
    if (this.isLockModalVisible && !this.isLocking) {
      this.closeLockModal();
    }
  }

  trackByFileName(_index: number, file: FileInfo): string {
    return file.name;
  }

  constructor(
    private readonly route: Router,
    private readonly http: HttpClient,
    private readonly roomAuth: RoomAuthService,
    private readonly seo: SeoService,
    @Inject(PLATFORM_ID) private readonly platformId: object
  ) {}

  ngOnInit(): void {
    this.seo.applyNoIndex('Sala de Arquivos – DontFile');

    const rawUrl = this.route.url.split('?')[0].split('#')[0];
    this.roomName = rawUrl.slice(1).replace(/^\/+|\/+$/g, '');

    if (isPlatformBrowser(this.platformId)) {
      this.initializeRoomAccess();
    } else {
      this.isLoading = false;
    }
  }

  ngOnDestroy(): void {
    this.stopPolling();
  }

  private startPolling(): void {
    if (!isPlatformBrowser(this.platformId)) {
      return;
    }
    this.stopPolling();
    this.refreshInterval = setInterval(() => {
      if (!this.isRoomLocked) {
        this.loadFiles();
      }
    }, 5000);
  }

  private stopPolling(): void {
    if (this.refreshInterval) {
      clearInterval(this.refreshInterval);
      this.refreshInterval = undefined;
    }
  }

  initializeRoomAccess(): void {
    if (!this.roomName) {
      this.isLoading = false;
      return;
    }

    this.isLoading = true;
    this.roomAuth
      .getAccessStatus(this.roomName)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
      next: (status) => {
        this.isPrivateRoom = status.isPrivate;
        if (status.isPrivate && !status.unlocked) {
          this.roomAuth.clearToken(this.roomName);
          this.isRoomLocked = true;
          this.isLoading = false;
          this.stopPolling();
          return;
        }

        this.isRoomLocked = false;
        this.loadFiles();
        this.startPolling();
      },
      error: (err) => {
        console.error('Erro ao verificar acesso da sala:', err);
        this.isLoading = false;
      }
    });
  }

  private handleUnauthorizedError(message = 'Sessão expirada ou sala protegida. Informe a senha.'): void {
    this.roomAuth.clearToken(this.roomName);
    this.isPrivateRoom = true;
    this.isRoomLocked = true;
    this.isLockModalVisible = false;
    this.files = [];
    this.isLoading = false;
    this.unlockError = message;
    this.stopPolling();
  }

  openLockModal(): void {
    if (this.isPrivateRoom || this.files.length > 0) {
      return;
    }
    this.lockPassword = '';
    this.lockPasswordConfirm = '';
    this.lockError = '';
    this.isLockModalVisible = true;
  }

  closeLockModal(): void {
    if (this.isLocking) return;
    this.isLockModalVisible = false;
    this.lockError = '';
  }

  submitLockRoom(): void {
    if (this.isLocking) return;

    const trimmed = this.lockPassword.trim();
    if (trimmed.length < 4) {
      this.lockError = 'A senha deve ter pelo menos 4 caracteres.';
      return;
    }
    if (this.lockPassword !== this.lockPasswordConfirm) {
      this.lockError = 'As senhas não coincidem.';
      return;
    }

    this.isLocking = true;
    this.lockError = '';
    this.roomAuth
      .lockRoom(this.roomName, this.lockPassword)
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        finalize(() => {
          this.isLocking = false;
        })
      )
      .subscribe({
        next: () => {
          this.isPrivateRoom = true;
          this.isRoomLocked = false;
          this.isLockModalVisible = false;
          this.lockPassword = '';
          this.lockPasswordConfirm = '';
          this.startPolling();
        },
        error: (err) => {
          this.lockError = err?.error?.error || 'Não foi possível tornar a sala privada.';
          if (err?.status === 409) {
            this.loadFiles();
          }
        }
      });
  }

  submitUnlockRoom(): void {
    if (this.isUnlocking) return;

    if (!this.unlockPassword) {
      this.unlockError = 'Digite a senha da sala.';
      return;
    }

    this.isUnlocking = true;
    this.unlockError = '';
    this.roomAuth
      .unlockRoom(this.roomName, this.unlockPassword)
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        finalize(() => {
          this.isUnlocking = false;
        })
      )
      .subscribe({
        next: () => {
          this.isRoomLocked = false;
          this.unlockPassword = '';
          this.unlockError = '';
          this.isLoading = true;
          this.loadFiles();
          this.startPolling();
        },
        error: (err) => {
          this.unlockError = err?.error?.error || 'Senha incorreta.';
        }
      });
  }

  lockCurrentTab(): void {
    if (!this.isPrivateRoom) return;
    this.roomAuth.clearToken(this.roomName);
    this.isRoomLocked = true;
    this.files = [];
    this.unlockPassword = '';
    this.unlockError = '';
    this.stopPolling();
  }

  copyRoomLink(): void {
    if (!isPlatformBrowser(this.platformId)) {
      return;
    }
    if (!navigator?.clipboard?.writeText) {
      alert('Copie o link diretamente da barra de endereço do navegador.');
      return;
    }
    const url = window.location.href;
    navigator.clipboard
      .writeText(url)
      .then(() => {
        alert('Link da sala copiado!');
      })
      .catch((err) => {
        console.error('Falha ao copiar link:', err);
        alert('Falha ao copiar. Por favor, copie o link da barra de endereço.');
      });
  }

  clearRoom(): void {
    if (!isPlatformBrowser(this.platformId)) {
      return;
    }
    const confirmMessage = this.isPrivateRoom
      ? 'Tem certeza que deseja apagar TODOS os arquivos desta sala? A proteção por senha também será removida.'
      : 'Tem certeza que deseja apagar TODOS os arquivos desta sala? Esta ação é irreversível.';

    if (!confirm(confirmMessage)) {
      return;
    }

    this.http
      .delete(`/api/${this.roomName}/delete-all`, {
        headers: this.roomAuth.getAuthHeaders(this.roomName)
      })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: () => {
          this.roomAuth.clearToken(this.roomName);
          this.isPrivateRoom = false;
          this.isRoomLocked = false;
          this.loadFiles();
        },
        error: (err) => {
          if (err?.status === 401) {
            this.handleUnauthorizedError();
            return;
          }
          alert('Erro ao limpar a sala.');
          console.error(err);
        }
      });
  }

  loadFiles(): void {
    if (!this.roomName || this.isRoomLocked) return;

    this.http
      .get<FileInfo[]>(`/api/${this.roomName}/files`, {
        headers: this.roomAuth.getAuthHeaders(this.roomName)
      })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (data) => {
          this.files = data.sort(
            (a, b) => new Date(b.uploadDate).getTime() - new Date(a.uploadDate).getTime()
          );
          this.isLoading = false;
        },
        error: (err) => {
          if (err?.status === 401) {
            this.handleUnauthorizedError();
            return;
          }
          console.error('Erro ao carregar arquivos:', err);
          this.isLoading = false;
        }
      });
  }

  onFileSelected(event: Event, fileInput: HTMLInputElement): void {
    const input = event.target as HTMLInputElement;
    this.handleFiles(input.files);
    fileInput.value = '';
  }

  onDragOver(event: DragEvent): void {
    event.preventDefault();
    this.isDragging = true;
  }

  onDragLeave(): void {
    this.isDragging = false;
  }

  onDrop(event: DragEvent, fileInput: HTMLInputElement): void {
    event.preventDefault();
    this.isDragging = false;
    this.handleFiles(event.dataTransfer?.files || null);
    fileInput.value = '';
  }

  handleFiles(files: FileList | null): void {
    if (!files || files.length === 0 || this.isRoomLocked) return;

    for (let i = 0; i < files.length; i++) {
      const file = files[i];

      if (file.size > 100 * 1024 * 1024) {
        alert(`Arquivo "${file.name}" é muito grande (máx: 100MB)`);
        continue;
      }

      const formData = new FormData();
      formData.append('file', file);

      this.pendingUploads += 1;
      this.isUploading = true;
      this.isUploadIndeterminate = false;
      this.uploadProgress = 0;

      this.http
        .post(`/api/${this.roomName}/upload`, formData, {
          headers: this.roomAuth.getAuthHeaders(this.roomName),
          reportProgress: true,
          observe: 'events'
        })
        .pipe(
          takeUntilDestroyed(this.destroyRef),
          finalize(() => {
            this.pendingUploads = Math.max(0, this.pendingUploads - 1);
            if (this.pendingUploads === 0) {
              this.isUploading = false;
              this.isUploadIndeterminate = false;
              this.uploadProgress = 0;
            }
          })
        )
        .subscribe({
          next: (event) => {
            if (event.type === HttpEventType.UploadProgress) {
              if (event.total) {
                const percent = Math.round((100 * event.loaded) / event.total);
                this.uploadProgress = percent;
                this.isUploadIndeterminate = false;
              } else {
                this.isUploadIndeterminate = true;
              }
            } else if (event.type === HttpEventType.Response) {
              this.loadFiles();
              this.isUploadIndeterminate = false;
              this.uploadProgress = 100;
            }
          },
          error: (err) => {
            if (err?.status === 401) {
              this.handleUnauthorizedError();
              return;
            }
            alert('Erro no upload: ' + file.name);
            console.error(err);
          }
        });
    }
  }

  downloadFile(filename: string): void {
    if (!isPlatformBrowser(this.platformId)) {
      return;
    }
    if (!this.isPrivateRoom) {
      window.location.href = `/api/${this.roomName}/download/${encodeURIComponent(filename)}`;
      return;
    }

    this.roomAuth
      .requestDownloadTicket(this.roomName, filename)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
      next: (res) => {
        window.location.href = `/api/${this.roomName}/download/${encodeURIComponent(filename)}?ticket=${encodeURIComponent(res.ticket)}`;
      },
      error: (err) => {
        if (err?.status === 401) {
          this.handleUnauthorizedError();
          return;
        }
        alert('Erro ao iniciar download do arquivo.');
        console.error(err);
      }
    });
  }

  deleteFile(filename: string): void {
    if (!isPlatformBrowser(this.platformId)) {
      return;
    }
    if (!confirm(`Tem certeza que deseja deletar "${filename}"?`)) return;

    this.http
      .delete(`/api/${this.roomName}/delete/${encodeURIComponent(filename)}`, {
        headers: this.roomAuth.getAuthHeaders(this.roomName)
      })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: () => {
          this.loadFiles();
        },
        error: (err) => {
          if (err?.status === 401) {
            this.handleUnauthorizedError();
            return;
          }
          alert('Erro ao deletar arquivo');
          console.error(err);
        }
      });
  }

  formatBytes(bytes: number): string {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i];
  }

  formatDate(date: string): string {
    return new Date(date).toLocaleString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  getFileCategory(filename: string): FileCategory {
    const extension = filename.split('.').pop()?.toLowerCase() || '';
    switch (extension) {
      case 'pdf':
        return 'pdf';
      case 'png':
      case 'jpg':
      case 'jpeg':
      case 'gif':
      case 'webp':
      case 'svg':
        return 'image';
      case 'mp4':
      case 'mov':
      case 'avi':
      case 'mkv':
        return 'video';
      case 'mp3':
      case 'wav':
      case 'ogg':
        return 'audio';
      case 'zip':
      case 'rar':
      case '7z':
      case 'tar':
      case 'gz':
        return 'archive';
      case 'js':
      case 'ts':
      case 'py':
      case 'html':
      case 'htm':
      case 'css':
      case 'json':
      case 'sql':
        return 'code';
      case 'xls':
      case 'xlsx':
      case 'csv':
        return 'sheet';
      case 'doc':
      case 'docx':
      case 'txt':
      case 'md':
      case 'ppt':
      case 'pptx':
        return 'doc';
      default:
        return 'file';
    }
  }
}
