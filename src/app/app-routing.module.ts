import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AuthGuard } from './core/guards/auth.guard';
import { LoginComponent } from './features/auth/login.component';
import { ProjectListComponent } from './features/projects/project-list.component';
import { ProjectDetailComponent } from './features/projects/project-detail.component';
import { TaskBoardComponent } from './features/tasks/task-board.component';

const routes: Routes = [
  { path: '',          redirectTo: '/projects', pathMatch: 'full' },
  { path: 'login',     component: LoginComponent },
  { path: 'projects',  component: ProjectListComponent,  canActivate: [AuthGuard] },
  { path: 'projects/:id', component: ProjectDetailComponent, canActivate: [AuthGuard] },
  { path: 'projects/:pid/tasks', component: TaskBoardComponent, canActivate: [AuthGuard] },
  { path: '**',        redirectTo: '/projects' }
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule {}
