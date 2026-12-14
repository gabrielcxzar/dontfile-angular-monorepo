import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { RoomCreatorComponent } from './room-creator.component';

describe('RoomCreatorComponent', () => {
  let component: RoomCreatorComponent;
  let fixture: ComponentFixture<RoomCreatorComponent>;
  let router: Router;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RoomCreatorComponent],
      providers: [provideRouter([])]
    }).compileComponents();

    router = TestBed.inject(Router);
    fixture = TestBed.createComponent(RoomCreatorComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('navigates to sanitized single and nested room paths', () => {
    const navSpy = spyOn(router, 'navigateByUrl').and.resolveTo(true);

    component.roomInput = 'Projeto Final / Entrega 2026';
    component.goToRoom();

    expect(component.errorMessage).toBe('');
    expect(navSpy).toHaveBeenCalledWith('/projeto-final/entrega-2026');
  });

  it('blocks reserved institutional slugs with a clear inline message', () => {
    const navSpy = spyOn(router, 'navigateByUrl').and.resolveTo(true);

    component.roomInput = 'sobre';
    component.goToRoom();

    expect(navSpy).not.toHaveBeenCalled();
    expect(component.errorMessage).toContain('reservado');
  });
});
