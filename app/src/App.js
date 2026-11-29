import React, { Component } from 'react';
import { BrowserRouter as Router, Switch, Route, Link } from 'react-router-dom';

import Home from './component/Home';
import LandingPage from './component/Landing/LandingPage';
import PortalLogin from './component/Auth/PortalLogin';

import Voting from './component/Voting/Voting';
import Outcomes from './component/Outcomes/Outcomes';
import FinalOutcomes from './component/Final_Outcomes/Final_Outcomes';
import Registration from './component/Registration/Registration';

import AddNews from './component/Admin/AddNews/AddNews';
import Verification from './component/Admin/Verification/Verification';
import ToastHost from './component/Toast';
import { RouteProgress, PageTransition } from './component/RouteProgress';

import './App.css';

export default class App extends Component {
  render() {
    return (
      <div className="App relative min-h-screen bg-[#040805] text-[#E6F4EA] font-mono">
        <div className="crt-scanlines fixed inset-0 z-30 no-print" aria-hidden="true" />
        <Router>
          <RouteProgress />
          <PageTransition>
            <Switch>
              <Route exact path="/" component={Home} />
              <Route exact path="/welcome" component={LandingPage} />
              <Route exact path="/Login" component={PortalLogin} />
              <Route exact path="/AddNews" component={AddNews} />
              <Route exact path="/Voting" component={Voting} />
              <Route exact path="/Outcomes" component={Outcomes} />
              <Route exact path="/Final_Outcomes" component={FinalOutcomes} />
              <Route exact path="/Registration" component={Registration} />
              <Route exact path="/Verification" component={Verification} />
              <Route exact path="*" component={NotFound} />
            </Switch>
          </PageTransition>
        </Router>
        <ToastHost />
      </div>
    );
  }
}

class NotFound extends Component {
  render() {
    return (
      <div className="min-h-screen bg-[#040805] text-[#E6F4EA] font-mono flex flex-col items-center justify-center p-6 space-y-4">
        <span className="px-2.5 py-1 rounded bg-[#0B1910] border border-[#784F0A] text-[#F59E0B] text-[11px] font-bold uppercase tracking-wider">
          ERR_404 // ROUTE_NOT_FOUND
        </span>
        <h1 className="text-3xl font-extrabold tracking-[-0.02em] text-[#E6F4EA] crt-hero-glow">
          Page Not Found
        </h1>
        <p className="text-[#7A9984] text-xs">
          The requested terminal route does not exist in this node.
        </p>
        <Link
          to="/"
          className="crt-btn-primary py-2.5 px-5 rounded-md transition-all text-xs"
        >
          → Return to FactVerify Gateway
        </Link>
      </div>
    );
  }
}
