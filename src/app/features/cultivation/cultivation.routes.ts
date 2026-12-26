import { Routes } from '@angular/router';

import { CultivationComponent } from './pages/cultivation/cultivation.component';

export default [

    {
        path: '',
        component: CultivationComponent
    },
    {
        path: ':id/history',
        loadComponent: () =>
            import('./pages/cultivation-history/cultivation-history.component')
                .then(m => m.CultivationHistoryComponent)
    }

] as Routes;