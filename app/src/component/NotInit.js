import React from "react";

const NotInit = () => {
  return (
    <div className="bg-[#0B0B0B] border border-[#222222] rounded-xl p-8 text-center space-y-2 font-sans">
      <span className="inline-block px-2.5 py-0.5 rounded bg-[#1C1D18] text-[#9A9B94] text-[11px] font-bold uppercase tracking-wider">
        Session Inactive
      </span>
      <h3 className="text-base font-bold text-[#F2F2F2]">
        Verification Round Not Initialized
      </h3>
      <p className="text-xs text-[#9A9B94]">
        Please wait for the administrator to initialize this session on Ethereum.
      </p>
    </div>
  );
};

export default NotInit;
