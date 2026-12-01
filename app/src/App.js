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
      <div className="App relative min-h-screen bg-[#111111] text-[#F2F2F2] font-sans">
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
      <div className="min-h-screen bg-[#111111] text-[#F2F2F2] font-sans flex flex-col items-center justify-center p-6 space-y-4 obs-ambient-glow">
        <span className="obs-eyebrow-active">ERR_404 • ROUTE_NOT_FOUND</span>
        <h1 className="font-display text-3xl font-medium tracking-[-0.03em] text-[#F2F2F2]">
          Page Not Found
        </h1>
        <p className="text-[#9A9B94] text-xs">
          The requested route does not exist in this FactVerify node.
        </p>
        <Link
          to="/"
          className="inline-flex items-center gap-2 obs-btn-primary py-2.5 px-5 text-xs"
        >
          <span>Return to FactVerify →</span>
        </Link>
      </div>
    );
  }
}
