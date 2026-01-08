
import { Component, OnInit } from '@angular/core';
import { environment } from 'src/environments/environment.prod';

@Component({
    selector: 'app-footer',
    templateUrl: './footer.component.html',
    styles: [`
    footer {
      font-size: 0.875rem;
      color: #2b3a44;
      font-family: "Poppins", "GraphikTT-Semibold", Arial, sans-serif;
    }
  `],
    imports: []
})
export class FooterComponent {
  appVersion = '';

  constructor(){
    this.appVersion = environment.versionInfo?.releaseVersion || ''
  }

}
