import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { HttpClientModule, HTTP_INTERCEPTORS } from '@angular/common/http';
import { ReactiveFormsModule, FormsModule } from '@angular/forms';

import { AppRoutingModule } from './app-routing.module';
import { AppComponent } from './app.component';

import { JwtInterceptor } from './core/interceptors/jwt.interceptor';
import { ErrorInterceptor } from './core/interceptors/error.interceptor';

import { ToastComponent } from './shared/components/toast/toast.component';
import { LoginComponent } from './features/auth/login.component';
import { ProjectListComponent } from './features/projects/project-list.component';
import { ProjectDetailComponent } from './features/projects/project-detail.component';
import { TaskBoardComponent } from './features/tasks/task-board.component';
import { TaskFormComponent } from './features/tasks/task-form.component';
import { TaskHistoryComponent } from './features/tasks/task-history.component';

@NgModule({
  declarations: [
    AppComponent,
    ToastComponent,
    LoginComponent,
    ProjectListComponent,
    ProjectDetailComponent,
    TaskBoardComponent,
    TaskFormComponent,
    TaskHistoryComponent
  ],
  imports: [
    BrowserModule,
    AppRoutingModule,
    HttpClientModule,
    ReactiveFormsModule,
    FormsModule
  ],
  providers: [
    { provide: HTTP_INTERCEPTORS, useClass: JwtInterceptor,  multi: true },
    { provide: HTTP_INTERCEPTORS, useClass: ErrorInterceptor, multi: true }
  ],
  bootstrap: [AppComponent]
})
export class AppModule {}
