export const UserListPage = () => {
  return (
    <>
      <div className="chat-leftsidebar me-lg-1 ms-lg-0">
        <div className="tab-content">
          <div className="tab-pane fade show active" id="pills-chat" role="tabpanel" aria-labelledby="pills-chat-tab">

            <div>
              <div className="px-4 pt-4">
                <h4 className="mb-4">Chats</h4>
                <div className="search-box chat-search-box">
                  <div className="input-group mb-3 rounded-3"  style={{display: "flex", alignItems: "center", position: "relative"}}>
                    <span className="" id="basic-addon1" style={{position: "absolute", top: "5px", left: "10px", zIndex: "999"}}>
                      <i className="ri-search-line search-icon font-size-18"></i>
                    </span>
                    <input type="text" className="form-control bg-light" placeholder="Search users"
                      aria-label="Search users" aria-describedby="basic-addon1" style={{paddingLeft: "40px"}}/>
                  </div>
                </div>
              </div>

              <div className="chat-message-list px-2 simplebar-scrollable-y" data-simplebar="init">
                <div className="simplebar-wrapper" style={{ margin: "0px -8px" }}>
                  <div className="simplebar-height-auto-observer-wrapper">
                    <div className="simplebar-height-auto-observer"></div>
                  </div>
                  <div className="simplebar-mask">
                    <div className="simplebar-offset" style={{ right: "0px", bottom: "0px" }}>
                      <div className="simplebar-content-wrapper" tabIndex="0" role="region" aria-label="scrollable content"
                        style={{ height: "100%", overflow: "hidden scroll" }}>
                        <div className="simplebar-content" style={{ padding: "0px 8px" }}>

                          <ul className="list-unstyled chat-list chat-user-list">
                            <li>
                              <a href="#">
                                <div className="d-flex">
                                  <div className="chat-user-img online align-self-center me-3 ms-0">
                                    <img src="assets/images/users/avatar-2.jpg" className="rounded-circle avatar-xs" alt="" />
                                    <span className="user-status"></span>
                                  </div>

                                  <div className="flex-grow-1 overflow-hidden">
                                    <h5 className="text-truncate font-size-15 mb-1">Patrick Hendricks</h5>
                                    <p className="chat-user-message text-truncate mb-0">Hey! there I'm available</p>
                                  </div>
                                  <div className="font-size-11">05 min</div>
                                </div>
                              </a>
                            </li>

                            <li className="unread">
                              <a href="#">
                                <div className="d-flex">
                                  <div className="chat-user-img away align-self-center me-3 ms-0">
                                    <img src="assets/images/users/avatar-3.jpg" className="rounded-circle avatar-xs" alt="" />
                                    <span className="user-status"></span>
                                  </div>
                                  <div className="flex-grow-1 overflow-hidden">
                                    <h5 className="text-truncate font-size-15 mb-1">Mark Messer</h5>
                                    <p className="chat-user-message text-truncate mb-0"><i
                                      className="ri-image-fill align-middle me-1 ms-0"></i> Images</p>
                                  </div>
                                  <div className="font-size-11">12 min</div>
                                  <div className="unread-message">
                                    <span className="badge badge-soft-danger rounded-pill">02</span>
                                  </div>
                                </div>
                              </a>
                            </li>

                          </ul>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="simplebar-placeholder" style={{ width: "380px", height: "890px" }}></div>
                </div>
              </div>

            </div>
          </div>
        </div>
      </div>
    </>
  )
}