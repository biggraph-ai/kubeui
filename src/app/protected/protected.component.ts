import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';

@Component({
    selector: 'app-protected',
    templateUrl: './protected.component.html',
    standalone: true,
})
export class ProtectedComponent implements OnInit {
  //  constructor() { }
  constructor(private router: Router) {}
  // ngOnInit(): void {
  // }
  ngOnInit() {
    this.router.navigate(['/si/home']);
  }
}
