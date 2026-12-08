import { Component, ElementRef, computed, inject, signal, viewChild } from '@angular/core';
import { CdkScrollable } from '@angular/cdk/scrolling';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import {
  IsActiveMatchOptions,
  NavigationEnd,
  Router,
  RouterLink,
  RouterLinkActive,
  RouterOutlet,
} from '@angular/router';
import { NgIcon, provideIcons } from '@ng-icons/core';
import {
  lucideChartColumn,
  lucideChevronDown,
  lucideChevronUp,
  lucideClipboardList,
  lucideFileText,
  lucideLayoutGrid,
  lucideLock,
  lucideLogOut,
  lucideMessageSquare,
  lucideMoon,
  lucideSettings2,
  lucideUserPlus,
  lucideUsers,
  lucideUtensils,
} from '@ng-icons/lucide';
import { HlmAvatarImports } from '@spartan-ng/helm/avatar';
import { HlmBadge } from '@spartan-ng/helm/badge';
import { HlmDialogImports } from '@spartan-ng/helm/dialog';
import { HlmDropdownMenuImports } from '@spartan-ng/helm/dropdown-menu';
import { AuthService } from '@core/auth/auth.service';
import { initials } from '@shared/initials';
import { filter } from 'rxjs';
import { ChangePasswordForm } from './change-password/change-password-form';

interface NavLink {
  path: string;
  label: string;
  icon: string;
}

interface NavSection {
  label: string;
  links: NavLink[];
  managerOnly?: boolean;
}

@Component({
  selector: 'app-staff-layout',
  imports: [
    CdkScrollable,
    RouterOutlet,
    RouterLink,
    RouterLinkActive,
    NgIcon,
    HlmAvatarImports,
    HlmBadge,
    HlmDialogImports,
    HlmDropdownMenuImports,
    ChangePasswordForm,
  ],
  providers: [
    provideIcons({
      lucideChevronDown,
      lucideChartColumn,
      lucideChevronUp,
      lucideClipboardList,
      lucideFileText,
      lucideLayoutGrid,
      lucideLock,
      lucideLogOut,
      lucideMessageSquare,
      lucideMoon,
      lucideSettings2,
      lucideUserPlus,
      lucideUsers,
      lucideUtensils,
    }),
  ],
  templateUrl: './staff-layout.html',
})
export class StaffLayout {
  protected readonly auth = inject(AuthService);
  private readonly main = viewChild.required<ElementRef<HTMLElement>>('main');

  private readonly allSections: NavSection[] = [
    {
      label: 'Service',
      links: [
        { path: '/staff', label: 'Day sheet', icon: 'lucideClipboardList' },
        { path: '/staff/walk-in', label: 'Walk-in', icon: 'lucideUserPlus' },
        { path: '/staff/tables', label: 'Tables', icon: 'lucideLayoutGrid' },
      ],
    },
    {
      label: 'Manage',
      managerOnly: true,
      links: [
        { path: '/staff/manager/menu', label: 'Menu', icon: 'lucideUtensils' },
        { path: '/staff/manager/staff', label: 'Staff', icon: 'lucideUsers' },
        { path: '/staff/manager/reviews', label: 'Reviews', icon: 'lucideMessageSquare' },
        { path: '/staff/manager/settings', label: 'Settings', icon: 'lucideSettings2' },
      ],
    },
    {
      label: 'AI',
      managerOnly: true,
      links: [
        { path: '/staff/manager/documents', label: 'Documents', icon: 'lucideFileText' },
        { path: '/staff/manager/ai-usage', label: 'AI usage', icon: 'lucideChartColumn' },
      ],
    },
  ];

  protected readonly exactPath: IsActiveMatchOptions = {
    paths: 'exact',
    queryParams: 'ignored',
    matrixParams: 'ignored',
    fragment: 'ignored',
  };
  protected readonly subPath: IsActiveMatchOptions = { ...this.exactPath, paths: 'subset' };

  protected readonly initials = computed(() => initials(this.auth.user()?.name ?? ''));

  protected readonly sections = computed(() => {
    const manager = this.auth.isManager();
    return this.allSections
      .filter((section) => !section.managerOnly || manager)
      .map((section) => ({
        ...section,
        links: section.links.map((link) =>
          manager && link.path === '/staff/tables'
            ? { ...link, path: '/staff/manager/tables' }
            : link,
        ),
      }));
  });

  protected readonly menuOpen = signal(false);
  protected readonly passwordOpen = signal(false);

  constructor() {
    inject(Router)
      .events.pipe(
        filter((event) => event instanceof NavigationEnd),
        takeUntilDestroyed(),
      )
      .subscribe(() => this.main().nativeElement.scrollTo({ top: 0 }));
  }
}
