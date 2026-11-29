import React from "react";

const NotInit = () => {
  return (
    <div className="bg-[#0A120D] border border-[#163320] rounded-xl p-8 text-center space-y-2 font-mono">
      <span className="inline-block px-2.5 py-0.5 rounded bg-[#070D09] text-[#7A9984] text-[11px] font-bold uppercase tracking-wider">
        Session Inactive
      </span>
      <h3 className="text-base font-bold text-[#E6F4EA]">
        Verification Round Not Initialized
      </h3>
      <p className="text-xs text-[#7A9984]">
        Please wait for the administrator to initialize this session on Ethereum.
      </p>
    </div>
  );
};

export default NotInit;
