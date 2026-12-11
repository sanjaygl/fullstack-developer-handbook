import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { LayoutService } from '../../core/layout/layout.service';
import { SessionService } from '../../core/auth/session.service';
import { Footer } from '../footer/footer';
import { Header } from '../header/header';
import { SideNav } from '../side-nav/side-nav';

// Smart layout component: connects the shell to layout and session state and holds the route outlet.
// The child components are presentational and receive plain inputs and outputs.
@Component({
  selector: 'app-frame',
  imports: [RouterOutlet, SideNav, Header, Footer],
  templateUrl: './frame.html',
  styleUrl: './frame.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Frame {
  protected readonly layout = inject(LayoutService);
  protected readonly session = inject(SessionService);
}
