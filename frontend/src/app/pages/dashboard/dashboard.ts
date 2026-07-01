import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { Article } from '../../models/article.model';
import { AdminUser } from '../../models/user-admin.model';
import { ArticlesService } from '../../services/articles.service';
import { UsersAdminService } from '../../services/users-admin.service';
import { AuthService, LoggedInUser } from '../../services/auth.service';

@Component({
  selector: 'app-dashboard',
  imports: [CommonModule, RouterLink],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.scss',
})
export class Dashboard implements OnInit {
  currentUser: LoggedInUser | null = null;

  articles: Article[] = [];
  users: AdminUser[] = [];

  loading = false;
  errorMessage = '';

  totalArticles = 0;
  draftCount = 0;
  reviewedCount = 0;
  publishedCount = 0;
  archivedCount = 0;
  userCount = 0;

  recentArticles: Article[] = [];

  constructor(
    private articlesService: ArticlesService,
    private usersAdminService: UsersAdminService,
    private authService: AuthService,
    private cdr: ChangeDetectorRef
  ) { }

  ngOnInit() {
    this.currentUser = this.authService.getUser();
    this.loadDashboardData();
  }

  loadDashboardData() {
    this.loading = true;
    this.errorMessage = '';

    this.articlesService.getArticles().subscribe({
      next: (articles) => {
        this.articles = articles;
        this.calculateArticleStats();
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: () => {
        this.errorMessage = 'Failed to load article dashboard data.';
        this.loading = false;
        this.cdr.detectChanges();
      },
    });

    if (this.hasRole(['ADMIN'])) {
      this.usersAdminService.getUsers().subscribe({
        next: (users) => {
          this.users = users;
          this.userCount = users.length;
          this.cdr.detectChanges();
        },
        error: () => {
          this.userCount = 0;
          this.cdr.detectChanges();
        },
      });
    }
  }

  calculateArticleStats() {
    this.totalArticles = this.articles.length;
    this.draftCount = this.articles.filter((article) => article.status === 'DRAFT').length;
    this.reviewedCount = this.articles.filter((article) => article.status === 'REVIEWED').length;
    this.publishedCount = this.articles.filter((article) => article.status === 'PUBLISHED').length;
    this.archivedCount = this.articles.filter((article) => article.status === 'ARCHIVED').length;

    this.recentArticles = [...this.articles]
      .sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      )
      .slice(0, 5);
  }

  hasRole(roles: string[]) {
    return this.authService.hasRole(roles);
  }

  getRoleLabel() {
    if (!this.currentUser) return 'Guest';

    const roleLabels: Record<string, string> = {
      ADMIN: 'Administrator',
      EDITOR: 'Editor',
      REVIEWER: 'Reviewer',
    };

    return roleLabels[this.currentUser.role] || this.currentUser.role;
  }

  getDashboardMessage() {
    if (!this.currentUser) return 'Welcome to the Cognibase Knowledge Base.';

    switch (this.currentUser.role) {
      case 'ADMIN':
        return 'Monitor the full knowledge-base workflow and user access control.';
      case 'EDITOR':
        return 'Create, upload, and manage draft knowledge articles for review.';
      case 'REVIEWER':
        return 'Review draft articles and publish approved knowledge content.';
      default:
        return 'Monitor Cognibase knowledge-base operations.';
    }
  }

  getStatusClass(status: string) {
    return status.toLowerCase().replace('_', '-');
  }
}
