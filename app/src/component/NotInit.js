import React from "react";

const NotInit = () => {
  return (
    <div className="bg-[#EAE4D9] border border-[#C2B9AA] rounded-xl p-8 text-center space-y-2 font-mono">
      <span className="inline-block px-2.5 py-0.5 rounded bg-[#D1C9BC] text-[#6E7180] text-[11px] font-bold uppercase tracking-wider">
        Session Inactive
      </span>
      <h3 className="text-base font-bold text-[#12131A]">
        Verification Round Not Initialized
      </h3>
      <p className="text-xs text-[#6E7180]">
        Please wait for the administrator to initialize this session on Ethereum.
      </p>
    </div>
  );
};

export default NotInit;
